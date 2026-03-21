import InfoTooltip from "./InfoTooltip";

type Props = {
	label: string;
	value: string | number;
	onChange?: (value: string) => void;
	suffix?: string;
	readOnly?: boolean;
	tooltip?: string;
	min?: number;
	max?: number;
};

function LabeledInput({
	label,
	value,
	onChange,
	suffix,
	readOnly = false,
	tooltip,
	min,
	max,
}: Props) {
	const inputClasses =
		"w-full rounded-lg border border-slate-50/10 bg-slate-50/5 px-3 py-2 text-sm text-slate-50 placeholder:text-slate-50/40 focus:border-cyan-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/40 disabled:cursor-not-allowed disabled:opacity-70";

	return (
		<label className="flex flex-col gap-2">
			<span className="flex items-center gap-2 text-sm font-medium text-slate-50">
				{label}
				{tooltip && <InfoTooltip content={tooltip} label={`Aide : ${label}`} />}
			</span>
			<div className="relative">
				<input
					value={value}
					inputMode="decimal"
					min={min}
					max={max}
					readOnly={readOnly}
					onChange={
						readOnly || !onChange
							? undefined
							: (event) => onChange(event.target.value)
					}
					className={`${inputClasses} ${suffix ? "pr-12" : ""}`}
					placeholder="0"
				/>
				{suffix && (
					<span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm text-slate-50/60">
						{suffix}
					</span>
				)}
			</div>
		</label>
	);
}

export default LabeledInput;
