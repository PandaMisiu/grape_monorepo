package org.mb.image_service.service;

import com.cloudinary.utils.ObjectUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.mb.image_service.model.PermissionType;
import org.springframework.http.*;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Arrays;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class ImageService {
    private final CloudinaryService cloudinaryService;
    private final RestTemplate restTemplate;

    public void uploadAvatar(MultipartFile file, String userID) throws IOException {
        Map params = ObjectUtils.asMap( "public_id", "avatars/"+userID, "overwrite", true );

        log.info("Uploading avatar for user {}", userID);
        cloudinaryService.uploadImage(file, params);
    }


    public List<PermissionType> getPermissions(String serverID, String jwtToken) {
        String url = "http://server-service:8083/api/roles/permissions?serverID="+serverID;

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(jwtToken);
        headers.setAccept(List.of(MediaType.APPLICATION_JSON));

        HttpEntity<Void> entity = new HttpEntity<>(headers);

        ResponseEntity<PermissionType[]> response = restTemplate.exchange(
                url,
                HttpMethod.GET,
                entity,
                PermissionType[].class,
                serverID
        );

        assert response.getBody() != null;
        return Arrays.asList(response.getBody());
    }

    public void uploadServerImage(MultipartFile file, String serverID, Jwt jwt) throws IOException {
        Map params = ObjectUtils.asMap( "public_id", "servers/"+serverID, "overwrite", true );

        log.info("Fetching permissions");
        List<PermissionType> permissions = getPermissions(serverID, jwt.getTokenValue());
        log.info("Permissions: {}", permissions);
        if (!permissions.contains(PermissionType.UPLOAD_SERVER_LOGO)) {
            throw new IllegalArgumentException("User does not have permission to upload server logo");
        }
        log.info("Uploading server logo");
        cloudinaryService.uploadImage(file, params);
    }
}
