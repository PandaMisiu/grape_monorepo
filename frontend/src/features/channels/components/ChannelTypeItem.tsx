type PropTypes = {
  id: string;
  name: string;
  label: string;
  value: string;
  handlePick: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function ChannelTypeItem({
  id,
  name,
  label,
  value,
  handlePick,
}: PropTypes) {
  return (
    <div className="flex w-full p-0.5 h-12 rounded-md bg-cst-gray-800 items-center">
      <input
        className="peer appearance-none shrink-0 mt-1 w-5 h-5 border-2 border-cst-gray-400 rounded-full ml-3 cursor-pointer"
        type="radio"
        id={id}
        name={name}
        value={value}
        onChange={handlePick}
      />
      <div className="pointer-events-none absolute w-3 h-3 rounded-full peer-checked:bg-cst-gray-400 ml-4 mt-1" />
      <label
        htmlFor={id}
        className="cursor-pointer w-full h-full flex items-center text-font-muted peer-checked:text-font-secondary"
      >
        <span className="ml-6">{label}</span>
      </label>
    </div>
  );
}
