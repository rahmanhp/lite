import { Fragment, type ComponentType, type ReactNode } from "react";
import { en as copy } from "@/content/en";
import nativeProps from "../../../packages/react-native/props.json";

type NativeProp = { name: string; type: string; default?: string; required?: boolean; description?: string };
type NativeComponent = { name: string; props: NativeProp[]; extends?: string };
export type DocTags = Record<"table" | "th" | "td" | "h3" | "p", ComponentType<{ children?: ReactNode }>> & { code: ComponentType<{ children?: string }> };

const all = nativeProps as Record<string, NativeComponent[]>;

/** The props of a React Native component, read from the source of its package. `tags` are the elements of the page. */
export function NativeProps({ of, tags: { table: Table, th: Th, td: Td, h3: H3, p: P, code: Code } }: { of: string; tags: DocTags }) {
  const t = copy.docs.nativeProps;
  return (all[of] ?? []).map(({ name, props, extends: parent }) => (
    <Fragment key={name}>
      <H3>{name}</H3>
      {props.length > 0 && (
        <Table>
          <thead>
            <tr>
              <Th>{t.columns.prop}</Th>
              <Th>{t.columns.type}</Th>
              <Th>{t.columns.default}</Th>
            </tr>
          </thead>
          <tbody>
            {props.map((prop) => (
              <tr key={prop.name}>
                <Td>
                  {prop.name}
                  {prop.description && <span className="mt-1 block text-caption text-fg-muted">{prop.description}</span>}
                </Td>
                <Td>
                  {/* Wide enough on a phone for a short type; the table scrolls sideways. */}
                  <div className="min-w-32">
                    <Code>{prop.type}</Code>
                  </div>
                </Td>
                <Td>
                  <div className="min-w-20">{prop.default ? <Code>{prop.default}</Code> : prop.required ? t.required : t.none}</div>
                </Td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
      {parent && (
        <P>
          {t.extends[0]}
          <Code>{parent}</Code>
          {t.extends[1]}
        </P>
      )}
    </Fragment>
  ));
}
