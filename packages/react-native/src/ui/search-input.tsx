import { CancelStrokeIcon, MagnifyingStrokeIcon } from "@liteds/icons-react-native";
import { useControlled } from "@/lib/controlled";
import { IconButton } from "./icon-button";
import { Input, type InputProps } from "./input";
import { Spinner } from "./spinner";

const LABELS = { clear: "Clear search", loading: "Searching" };

export type SearchInputProps = Omit<InputProps, "leadingIcon" | "trailing"> & {
  value?: string;
  defaultValue?: string;
  /** Called by the search key of the keyboard. */
  onSearch?: (value: string) => void;
  /** Turns the icon into a spinner while results load. */
  loading?: boolean;
  labels?: Partial<typeof LABELS>;
};

/** A field to search with, and a button that empties it. */
export function SearchInput({ value: valueProp, defaultValue = "", onValueChange, onSearch, loading = false, labels, ...props }: SearchInputProps) {
  const l = { ...LABELS, ...labels };
  const [value, setValue] = useControlled(valueProp, defaultValue, onValueChange);
  return (
    <Input
      role="searchbox"
      returnKeyType="search"
      autoCorrect={false}
      {...props}
      value={value}
      onValueChange={setValue}
      onSubmitEditing={(event) => {
        props.onSubmitEditing?.(event);
        onSearch?.(value);
      }}
      leadingIcon={loading ? <Spinner size={18} label={l.loading} color="fgMuted" /> : <MagnifyingStrokeIcon />}
      trailing={
        value !== "" && (
          <IconButton size="sm" color="fgMuted" aria-label={l.clear} disabled={props.disabled} onPress={() => setValue("")} mr={-2}>
            <CancelStrokeIcon />
          </IconButton>
        )
      }
    />
  );
}
