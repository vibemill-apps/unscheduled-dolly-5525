interface Props {
  prompts: string[];
  onSelect: (prompt: string) => void;
}

export default function PromptChips({ prompts, onSelect }: Props) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
      {prompts.map((prompt, idx) => (
        <button
          key={idx}
          onClick={() => onSelect(prompt)}
          className="whitespace-nowrap px-3 py-1.5 bg-green-50 border border-green-200 text-green-800 rounded-full text-xs font-medium hover:bg-green-100 transition-colors"
        >
          {prompt}
        </button>
      ))}
    </div>
  );
}
