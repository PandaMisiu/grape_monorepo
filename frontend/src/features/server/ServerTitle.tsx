type PropTypes = {
  name: string;
};

export default function ServerTitle({ name }: PropTypes) {
  return (
    <span className="text-customLightest font-medium text-lg truncate font-nunito">
      {name}
    </span>
  );
}
