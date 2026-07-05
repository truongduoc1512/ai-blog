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

        // 2. Tạo bản tóm tắt tự động bằng Gemini AI
        String summary = geminiService.generateSummary(request.getContent());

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

    // Hàm tiện ích: Biến Entity Post thành DTO PostResponse
    private PostResponse mapToResponse(Post post) {
        PostResponse response = new PostResponse();
        response.setId(post.getId());
        response.setTitle(post.getTitle());
        response.setContent(post.getContent());
        response.setSummary(post.getSummary());
        response.setAuthorName(post.getAuthor().getFullName()); // Lấy tên từ bảng User sang
        response.setCreatedAt(post.getCreatedAt());
        return response;
    }
}