import InfoTooltip from "./InfoTooltip";

type InlineDetailProps = {
	label: string;
	value: string;
	tooltip?: string;
};

function InlineDetail({ label, value, tooltip }: InlineDetailProps) {
	return (
		<div className="flex items-center justify-between gap-3 text-slate-50/80">
			<span className="flex items-center gap-2 text-sm">
				{label}
				{tooltip && <InfoTooltip content={tooltip} label={`Aide : ${label}`} />}
			</span>
			<span className="text-sm font-semibold">{value}</span>
		</div>
	);
}

export default InlineDetail;
