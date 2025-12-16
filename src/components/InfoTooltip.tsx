import * as Tooltip from "@radix-ui/react-tooltip";

type InfoTooltipProps = {
	content: string;
	label?: string;
};

function InfoTooltip({ content, label = "Aide" }: InfoTooltipProps) {
	return (
		<Tooltip.Root>
			<Tooltip.Trigger asChild>
				<button
					type="button"
					className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-white/20 bg-white/5 text-[10px] font-semibold text-white/80 transition hover:border-white-400 hover:text-white-200 focus:outline-none focus:ring-2 focus:ring-white-400 focus:ring-offset-0"
					aria-label={label}
				>
					?
				</button>
			</Tooltip.Trigger>
			<Tooltip.Portal>
				<Tooltip.Content
					side="top"
					align="start"
					sideOffset={8}
					className="max-w-xs rounded-md border border-slate-600 bg-slate-900 px-3 py-2 text-xs text-white shadow-lg shadow-black/50"
				>
					{content}
					<Tooltip.Arrow className="fill-slate-600 shadow-black/50" width={16} height={8} />
				</Tooltip.Content>
			</Tooltip.Portal>
		</Tooltip.Root>
	);
}

export default InfoTooltip;
