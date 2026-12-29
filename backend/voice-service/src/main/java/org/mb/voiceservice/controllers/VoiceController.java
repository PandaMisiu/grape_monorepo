package org.mb.voiceservice.controllers;

import lombok.RequiredArgsConstructor;
import org.mb.voiceservice.service.VoiceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/voice")
@RequiredArgsConstructor
public class VoiceController {

    private final VoiceService voiceService;

    @GetMapping("/token")
    public ResponseEntity<String> getToken(@RequestParam String channelID, @RequestParam String userID) {
        return ResponseEntity.ok(voiceService.generateVoiceToken(channelID, userID));
    }

    @GetMapping("/channel/users")
    public Object getChannelUsers(@RequestParam String channelID) {
        return voiceService.getChannelUsers(channelID);
    }
}
