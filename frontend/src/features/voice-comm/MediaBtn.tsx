import Icon from "@components/general/Icon";

type PropTypes = {
  iconName: string;
  className?: string;
  onClick?: () => void;
};

export default function MediaBtn({ iconName, className, onClick }: PropTypes) {
  return (
    <button
      className={`${className} cursor-pointer rounded-sm h-full aspect-square bg-cst-gray-600 hover:bg-cst-gray-500 flex items-center justify-center`}
      onClick={onClick}
    >
      <Icon>{iconName}</Icon>
    </button>
  );
}
