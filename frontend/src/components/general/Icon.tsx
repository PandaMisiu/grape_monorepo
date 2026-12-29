type PropTypes = {
  children: React.ReactNode;
  className?: string;
};

export default function Icon({ children, className }: PropTypes) {
  return (
    <span className={`material-symbols-outlined ${className}`}>{children}</span>
  );
}
