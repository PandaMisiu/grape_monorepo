import PrimaryBtn from "@components/buttons/PrimaryBtn";
import Icon from "@components/general/Icon";
import ModalTitle from "@features/modal/general/ModalTitle";
import { uploadAvatar, uploadServerImage } from "@services/imageService";
import { addNotification } from "@store/store";
import { useCallback, useState } from "react";
import Cropper from "react-easy-crop";
import { useDispatch } from "react-redux";
import { useParams } from "react-router-dom";

type PropTypes = {
  closeCreator: () => void;
  serverUpload: boolean;
};

export default function ImageUploader({
  closeCreator,
  serverUpload,
}: PropTypes) {
  const dispatch = useDispatch();
  const { serverID } = useParams();
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<{
    width: number;
    height: number;
    x: number;
    y: number;
  } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    const file = files && files[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onloadend = () => setImageSrc(reader.result as string);
      reader.readAsDataURL(file);
    } else {
      dispatch(
        addNotification({
          type: "error",
          message: "Please upload a valid image.",
        })
      );
      if (e.target) e.target.value = "";
      setImageSrc(null);
    }
  };

  const onCropComplete = useCallback(
    (
      _: unknown,
      croppedAreaPixels: { width: number; height: number; x: number; y: number }
    ) => {
      setCroppedAreaPixels(croppedAreaPixels);
    },
    []
  );

  const generateCroppedImage = useCallback(async () => {
    if (!imageSrc || !croppedAreaPixels) return;

    const image = new Image();
    image.src = imageSrc;
    await new Promise((resolve) => (image.onload = resolve));

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = croppedAreaPixels.width;
    canvas.height = croppedAreaPixels.height;

    ctx.drawImage(
      image,
      croppedAreaPixels.x,
      croppedAreaPixels.y,
      croppedAreaPixels.width,
      croppedAreaPixels.height,
      0,
      0,
      croppedAreaPixels.width,
      croppedAreaPixels.height
    );

    return new Promise<Blob>((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
        },
        "image/jpeg",
        0.9
      );
    });
  }, [imageSrc, croppedAreaPixels]);

  return (
    <div
      className="fixed inset-0 bg-transparent flex justify-center items-center z-10 backdrop-brightness-50"
      onMouseDown={closeCreator}
    >
      <div
        className="bg-cst-gray-700 rounded-md z-20 max-h-[90dvh] overflow-y-auto w-[80%] max-w-[600px] flex flex-col"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <ModalTitle name="Upload image" closeFunction={closeCreator} />
        <div className="p-4 mt-4 w-full">
          <div className="w-full max-w-md mx-auto">
            {!imageSrc && (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-cst-green-500 transition cursor-pointer min-h-50 flex justify-center items-center relative">
                <label className="flex flex-col items-center cursor-pointer absolute inset-0 justify-center">
                  <Icon className="text-gray-400">upload</Icon>
                  <span className="text-gray-500 font-medium mb-2">
                    Drag & Drop or Click to Upload
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </label>
              </div>
            )}

            {imageSrc && (
              <div className="relative w-full h-64 bg-gray-100 rounded-lg overflow-hidden">
                <Cropper
                  image={imageSrc}
                  crop={crop}
                  zoom={zoom}
                  aspect={1}
                  onCropChange={setCrop}
                  onZoomChange={setZoom}
                  onCropComplete={onCropComplete}
                />
              </div>
            )}

            <div className="w-full flex gap-x-2 justify-center mt-4">
              <PrimaryBtn
                name="Cancel"
                className="bg-error-500 w-[120px] hover:bg-error-700"
                onClick={closeCreator}
              />
              <PrimaryBtn
                name="Confirm"
                className="w-[120px]"
                onClick={async () => {
                  const croppedBlob = await generateCroppedImage();
                  try {
                    if (croppedBlob) {
                      if (serverUpload && serverID) {
                        await uploadServerImage(croppedBlob, serverID);
                      } else if (!serverUpload) {
                        await uploadAvatar(croppedBlob);
                      } else {
                        throw new Error("No server ID provided");
                      }
                    } else {
                      throw new Error("No cropped image generated");
                    }
                  } catch {
                    dispatch(
                      addNotification({
                        type: "error",
                        message: "Something went wrong when uploading.",
                      })
                    );
                  } finally {
                    closeCreator();
                  }
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
