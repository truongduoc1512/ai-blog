package com.blog.backend.service;

import com.blog.backend.dto.PostRequest;
import com.blog.backend.dto.PostResponse;
import com.blog.backend.entity.Post;
import com.blog.backend.entity.User;
import com.blog.backend.repository.PostRepository;
import com.blog.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PostService {

    private final PostRepository postRepository;
    // Cần gọi UserRepository để tìm xem ông Tác giả (User) có tồn tại trong DB không
    private final UserRepository userRepository; 
    private final GeminiService geminiService;

    // Hàm tạo bài viết mới
    public PostResponse createPost(PostRequest request, String username) {
        // 1. Tìm User dưới DB dựa vào username đăng nhập
        User author = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy User với tên đăng nhập này!"));

        // 2. Không tạo bản tóm tắt tự động bằng Gemini AI nữa (chuyển sang yêu cầu on-demand)
        String summary = null;

        // 3. Chuyển dữ liệu từ DTO sang Entity
        Post post = Post.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .summary(summary)
                .author(author) // Gắn thực thể User vào bài viết
                .build();

        // 4. Lưu xuống Database
        Post savedPost = postRepository.save(post);

        // 5. Trả về Response sạch sẽ
        return mapToResponse(savedPost);
    }

    // Hàm lấy danh sách tất cả bài viết (đã tối ưu JOIN FETCH để tránh lỗi N+1 Query)
    public List<PostResponse> getAllPosts() {
        return postRepository.findAllWithAuthor()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    // Hàm cập nhật bài viết
    public PostResponse updatePost(Long id, PostRequest request, String username) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết với ID: " + id));

        // Kiểm tra quyền: Chỉ cho phép chính tác giả hoặc Admin cập nhật
        User currentUser = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy User!"));

        if (!post.getAuthor().getUsername().equals(username) && !"ROLE_ADMIN".equals(currentUser.getRole())) {
            throw new RuntimeException("Bạn không có quyền sửa bài viết này!");
        }

        post.setTitle(request.getTitle());
        post.setContent(request.getContent());
        
        // Cập nhật lại bản tóm tắt tự động nếu nội dung thay đổi
        String summary = geminiService.generateSummary(request.getContent());
        post.setSummary(summary);

        Post updatedPost = postRepository.save(post);
        return mapToResponse(updatedPost);
    }

    // Hàm xóa bài viết
    public void deletePost(Long id, String username) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết với ID: " + id));

        // Kiểm tra quyền: Chỉ cho phép chính tác giả hoặc Admin xóa
        User currentUser = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy User!"));

        if (!post.getAuthor().getUsername().equals(username) && !"ROLE_ADMIN".equals(currentUser.getRole())) {
            throw new RuntimeException("Bạn không có quyền xóa bài viết này!");
        }

        postRepository.delete(post);
    }

    // Hàm tóm tắt bài viết bằng Gemini AI theo yêu cầu (on-demand)
    public PostResponse summarizePost(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy bài viết với ID: " + id));

        // Gọi Gemini AI để tạo bản tóm tắt
        String summary = geminiService.generateSummary(post.getContent());
        post.setSummary(summary);

        Post updatedPost = postRepository.save(post);
        return mapToResponse(updatedPost);
    }

    // Hàm tiện ích: Biến Entity Post thành DTO PostResponse
    private PostResponse mapToResponse(Post post) {
        PostResponse response = new PostResponse();
        response.setId(post.getId());
        response.setTitle(post.getTitle());
        response.setContent(post.getContent());
        response.setSummary(post.getSummary());
        response.setAuthorName(post.getAuthor().getFullName()); // Lấy tên từ bảng User sang
        response.setAuthorUsername(post.getAuthor().getUsername()); // Lấy username để định danh duy nhất
        response.setAuthorAvatar(post.getAuthor().getAvatar()); // Lấy ảnh đại diện từ bảng User sang
        response.setCreatedAt(post.getCreatedAt());
        return response;
    }
}