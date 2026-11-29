import { Show, type JSX } from 'solid-js';
import { INPUT_CLASS } from '@/constants/styles';

interface FieldProps {
	label: string;
	error?: string;
	children: JSX.Element;
}

interface ControlProps {
	value: string;
	onValue: (value: string) => void;
}

// Label, control and the field's error message, so every field lines up the same.
export const FormField = (props: FieldProps): JSX.Element => {
	return (
		<label class="flex flex-col gap-1.5 text-sm font-bold text-ink">
			{props.label}
			{props.children}
			<Show when={props.error}>{(message) => <span class="font-normal text-danger">{message()}</span>}</Show>
		</label>
	);
};

export const TextInput = (props: ControlProps & { type?: 'text' | 'email' }): JSX.Element => {
	return (
		<input
			type={props.type ?? 'text'}
			class={INPUT_CLASS}
			value={props.value}
			onInput={(inputEvent) => props.onValue(inputEvent.currentTarget.value)}
		/>
	);
};

export const TextArea = (props: ControlProps & { rows: number }): JSX.Element => {
	return (
		<textarea
			rows={props.rows}
			class={INPUT_CLASS}
			value={props.value}
			onInput={(inputEvent) => props.onValue(inputEvent.currentTarget.value)}
		/>
	);
};
