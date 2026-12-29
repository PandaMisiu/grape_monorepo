type PropTypes = {
  setCheckboxValue: (value: string) => void;
  id: string;
  label: string;
  isChecked: boolean | undefined;
};

export default function PermissionCheckbox({
  setCheckboxValue,
  id,
  label,
  isChecked,
}: PropTypes) {
  return (
    <div className="flex w-full p-0.5 min-h-12 rounded-md bg-cst-gray-800 items-center">
      <input
        className="peer appearance-none shrink-0 w-5 h-5 border-2 border-cst-gray-400 rounded-sm ml-3 cursor-pointer checked:bg-cst-green-400"
        type="checkbox"
        id={id}
        name={id}
        checked={isChecked}
        onChange={(event) => setCheckboxValue(event.target.value)}
      />
      <label
        htmlFor={id}
        className="cursor-pointer w-full min-h-12 flex items-center text-font-muted peer-checked:text-font-primary hover:text-font-secondary"
      >
        <span className="ml-6 select-none">{label}</span>
      </label>
    </div>
  );
}
