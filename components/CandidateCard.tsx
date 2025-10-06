interface Props {
  id: string;
  name: string;
  party?: string | null;
  photo?: string | null;
  selected?: boolean;
  onSelect: (id: string) => void;
}

export default function CandidateCard({ id, name, party, photo, selected, onSelect }: Props) {
  return (
    <button
      onClick={() => onSelect(id)}
      className={`w-full text-left rounded-2xl border p-3 flex items-center gap-3 ${selected ? "border-black" : "border-neutral-200"}`}
    >
      <div className="size-12 rounded-full bg-neutral-200 overflow-hidden">
        {photo ? <img src={photo} alt={name} className="w-full h-full object-cover" /> : null}
      </div>
      <div className="flex-1">
        <p className="font-medium leading-tight">{name}</p>
        {party ? <p className="text-xs text-neutral-500">{party}</p> : null}
      </div>
      <div className={`size-5 rounded-full border ${selected ? "bg-black border-black" : "border-neutral-300"}`} />
    </button>
  );
}
