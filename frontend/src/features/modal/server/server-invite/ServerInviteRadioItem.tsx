type PropTypes = {
  id: string;
  name: string;
  value: string;
  label: "3h" | "1d" | "inf";
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function ServerInviteRadioItem({
  id,
  name,
  value,
  label,
  onChange,
}: PropTypes) {
  return (
    <div className="select-none flex-1">
      <input
        id={id}
        className="absolute opacity-0 peer"
        type="radio"
        name={name}
        value={value}
        onChange={onChange}
      />
      <label
        htmlFor={id}
        className="cursor-pointer bg-cst-gray-800 min-w-12 h-12 rounded-lg flex justify-center items-center text-font-muted  peer-checked:bg-cst-gray-600 peer-checked:text-font-primary hover:bg-cst-gray-550 hover:text-font-secondary"
      >
        {label}
      </label>
    </div>
  );
}
