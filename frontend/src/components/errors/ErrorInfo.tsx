type PropTypes = {
  error: string;
};

export default function ErrorInfo({ error }: PropTypes) {
  return <span className="text-error-200 font-medium">{error}</span>;
}
