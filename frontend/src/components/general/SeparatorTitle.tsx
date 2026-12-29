type PropTypes = {
  children: React.ReactNode;
};

export default function SeparatorTitle({ children }: PropTypes) {
  return (
    <span className="inline-block font-bold text-sm mt-4">{children}</span>
  );
}
