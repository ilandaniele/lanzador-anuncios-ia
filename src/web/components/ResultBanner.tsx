export function ResultBanner({
  result,
  okText,
  errorText,
}: {
  result: string;
  okText?: string;
  errorText: string;
}) {
  if (result === "ok")
    return (
      <p role="status" className="rounded-sm bg-gain-soft p-3 text-gain">
        {okText}
      </p>
    );
  return (
    <p role="alert" className="rounded-sm bg-loss-soft p-3 text-loss">
      {errorText}
    </p>
  );
}
