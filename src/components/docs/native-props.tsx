import { Children, Fragment, isValidElement, type ComponentType, type ReactNode } from "react";
import { en as copy } from "@/content/en";
import { textOf } from "@/lib/docs";
import nativeProps from "../../../packages/react-native/props.json";
import { ByFramework } from "./code-tabs";

type NativeProp = { name: string; type: string; default?: string; required?: boolean; description?: string };
type NativeComponent = { name: string; props: NativeProp[]; extends?: string };
export type DocTags = Record<"table" | "th" | "td" | "h3" | "p", ComponentType<{ children?: ReactNode }>> & { code: ComponentType<{ children?: string }> };

const all = nativeProps as Record<string, NativeComponent[]>;

/**
 * A table of a component page. The one with the props has a second version, for people who picked React Native in the code
 * example: read from the source of the package, because some props differ there. `tags` are the elements of the page.
 */
export function DocTable({ page, table, tags }: { page: string; table: ReactNode; tags: DocTags }) {
  const components = page.startsWith("components/web/") ? all[page.split("/")[2]] : undefined;
  if (!components || !isPropsTable(table)) return table;
  return <ByFramework versions={{ "react-native": <NativeProps components={components} tags={tags} /> }}>{table}</ByFramework>;
}

/** Whether the first cell of the table is "Prop". */
function isPropsTable(table: ReactNode) {
  const head = isValidElement<{ children?: ReactNode }>(table) ? Children.toArray(table.props.children)[0] : null;
  return textOf(head).startsWith(copy.docs.nativeProps.columns.prop);
}

function NativeProps({ components, tags: { table: Table, th: Th, td: Td, h3: H3, p: P, code: Code } }: { components: NativeComponent[]; tags: DocTags }) {
  const t = copy.docs.nativeProps;
  return components.map(({ name, props, extends: parent }) => (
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
                <Td>{prop.default ? <Code>{prop.default}</Code> : prop.required ? t.required : t.none}</Td>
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
