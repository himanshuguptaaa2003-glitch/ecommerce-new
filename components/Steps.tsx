const STEPS = ["Address", "Payment", "Done"];

export default function Steps({ current }: { current: 0 | 1 | 2 }) {
  return (
    <ol className="flex items-center justify-center gap-2 sm:gap-4 mb-8 text-sm">
      {STEPS.map((s, i) => (
        <li key={s} className="flex items-center gap-2 sm:gap-4">
          <span className={`flex items-center gap-2 ${i <= current ? "text-rose-dark font-semibold" : "text-mauve"}`}>
            <span className={`w-7 h-7 rounded-full grid place-items-center text-xs font-bold ${i < current ? "bg-mint text-white" : i === current ? "bg-rose text-white" : "bg-petal text-mauve"}`}>
              {i < current ? "✓" : i + 1}
            </span>
            {s}
          </span>
          {i < STEPS.length - 1 && <span className={`w-8 sm:w-16 h-0.5 ${i < current ? "bg-mint" : "bg-petal"}`} />}
        </li>
      ))}
    </ol>
  );
}
