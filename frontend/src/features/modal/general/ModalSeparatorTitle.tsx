type PropTypes = {
  children: React.ReactNode;
};

export default function ModalSeparatorTitle({ children }: PropTypes) {
  return (
    <span className="font-nunito text-font-muted text-xl">{children}</span>
  );
}
