import InfoTooltip from "./InfoTooltip";

type Tone = "amber" | "cyan" | "jade" | "negative";

type SummaryStatProps = {
	label: string;
	value: string;
	tone: Tone;
	tooltip?: string;
};

function SummaryStat({ label, value, tone, tooltip }: SummaryStatProps) {
	const toneClasses = {
		amber: "text-amber-200",
		cyan: "text-cyan-200",
		jade: "text-emerald-200",
		negative: "text-red-300",
	} as const;

	return (
		<div className="rounded-xl border border-slate-50/10 bg-slate-50/5 px-3 py-3">
			<p className="flex items-center gap-2 text-sm text-slate-50/60">
				{label}
				{tooltip && <InfoTooltip content={tooltip} label={`Aide : ${label}`} />}
			</p>
			<p className={`text-2xl font-bold ${toneClasses[tone]}`}>{value}</p>
		</div>
	);
}

export default SummaryStat;
