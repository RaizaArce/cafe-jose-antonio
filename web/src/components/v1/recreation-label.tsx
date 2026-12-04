// Required label for any AI-made historical image or video (project rule).
export function RecreationLabel({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-block rounded bg-cafe/85 px-2 py-0.5 text-[0.8rem] font-medium text-crema ${className}`}>
      Recreación histórica
    </span>
  );
}
