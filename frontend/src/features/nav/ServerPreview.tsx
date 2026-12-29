type PropTypes = {
  serverID: string;
};

export default function ServerPreview({ serverID }: PropTypes) {
  const url = `https://res.cloudinary.com/dubn29zlf/image/upload/servers/${serverID}.jpg`;
  const fallback =
    "https://res.cloudinary.com/dubn29zlf/image/upload/v1756212759/default_ugphvh.jpg";

  return (
    <div
      className="w-full h-full rounded-lg overflow-hidden bg-cover bg-center"
      style={{ backgroundImage: `url(${url}), url(${fallback})` }}
    />
  );
}
