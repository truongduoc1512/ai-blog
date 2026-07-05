package com.blog.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

@Service
public class GeminiService {
    @Value("${gemini.api.key:}")
    private String apiKey;
    
    @Value("${gemini.api.url:}")
    private String apiUrl;

    private final RestTemplate restTemplate = new RestTemplate();

    public String generateSummary(String content) {
        if (apiKey == null || apiKey.isEmpty() || apiUrl == null || apiUrl.isEmpty()) {
            return "Không thể tạo bản tóm tắt tự động (Thiếu cấu hình API Key).";
        }
        
        String url = apiUrl + "?key=" + apiKey;
        
        // Tạo cấu trúc Body JSON gửi sang Gemini
        Map<String, Object> requestBody = Map.of(
            "contents", List.of(
                Map.of("parts", List.of(
                    Map.of("text", "Hãy tóm tắt bài viết sau đây bằng tiếng Việt trong khoảng 2-3 câu ngắn gọn: " + content)
                ))
            )
        );

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, requestBody, Map.class);
            // Trích xuất kết quả từ Response JSON của Gemini
            List candidates = (List) response.getBody().get("candidates");
            Map firstCandidate = (Map) candidates.get(0);
            Map contentMap = (Map) firstCandidate.get("content");
            List parts = (List) contentMap.get("parts");
            Map firstPart = (Map) parts.get(0);
            return (String) firstPart.get("text");
        } catch (Exception e) {
            // In ra console lỗi chi tiết để dễ dàng kiểm tra nguyên nhân (ví dụ: Sai API Key, Lỗi kết nối...)
            System.err.println("Lỗi gọi Gemini API: " + e.getMessage());
            e.printStackTrace();
            // Nếu lỗi (hoặc hết hạn Key), trả về bản tóm tắt mặc định để không làm sập luồng tạo bài viết
            return "Không thể tạo bản tóm tắt tự động.";
        }
    }
}

