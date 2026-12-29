type PropTypes = {
  name: string;
  onClick: (() => void) | ((e: React.FormEvent) => void);
};

export default function TextBtn({ name, onClick }: PropTypes) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="bg-transparent cursor-pointer transition text-font-muted pl-2 pr-2 hover:text-font-secondary font-nunito"
    >
      {name}
    </button>
  );
}
