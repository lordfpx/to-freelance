import InfoTooltip from "./InfoTooltip";

type Tone = "amber" | "cyan" | "jade";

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
	} as const;

	return (
		<div className="rounded-xl border border-white/10 bg-white/5 px-3 py-3">
			<p className="flex items-center gap-2 text-sm text-white/60">
				{label}
				{tooltip && <InfoTooltip content={tooltip} label={`Aide : ${label}`} />}
			</p>
			<p className={`text-2xl font-bold ${toneClasses[tone]}`}>{value}</p>
		</div>
	);
}

export default SummaryStat;
