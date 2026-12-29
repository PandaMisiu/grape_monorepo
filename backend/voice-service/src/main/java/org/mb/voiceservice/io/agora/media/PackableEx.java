package org.mb.voiceservice.io.agora.media;

public interface PackableEx extends Packable {
    void unmarshal(ByteBuf in);
}
