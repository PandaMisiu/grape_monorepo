package org.mb.image_service.contollers;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.image_service.response.ApiResponse;
import org.mb.image_service.service.ImageService;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/images")
@RequiredArgsConstructor
@Slf4j
public class ImageController {

    private final ImageService imageService;

    @PostMapping("/avatar/upload")
    public ApiResponse uploadAvatar(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal Jwt jwt
    ) throws Exception {
        imageService.uploadAvatar(file, jwt.getSubject());
        return new ApiResponse(true, "Avatar uploaded");
    }

    @PostMapping("/server/upload")
    public ApiResponse uploadServerImage(
            @RequestParam("file") MultipartFile file,
            @RequestParam("serverID") String serverID,
            @AuthenticationPrincipal Jwt jwt
    ) throws Exception {
        imageService.uploadServerImage(file, serverID, jwt);
        return new ApiResponse(true, "Server image uploaded");
    }

}

