import RequiredStar from "./RequiredStar";

type PropTypes = {
  type: "text" | "password" | "date";
  label: string;
  name: string;
  placeholder?: string;
  required: boolean;
  value?: string;
  onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
};

export default function InputField({
  type,
  label,
  name,
  placeholder,
  required,
  onChange,
  value,
}: PropTypes) {
  return (
    <div className="w-full font-nunito text-font-primary">
      <label className="block text-sm font-semibold mb-1">
        {label} {required && <RequiredStar />}
      </label>
      <input
        type={type}
        name={name}
        value={value}
        placeholder={placeholder}
        className="w-full h-11 px-3 text-base bg-cst-gray-800 rounded-md focus:outline-none focus:ring-2 focus:ring-cst-green-600 transition"
        required={required}
        onChange={onChange}
      />
    </div>
  );
}
