import { PlusStrokeIcon } from "@liteds/icons-react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldLabel, FieldMessage } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

test("a button has a name and a press", async () => {
  const press = jest.fn();
  await render(<Button onPress={press}><PlusStrokeIcon />New project</Button>);
  await fireEvent.press(screen.getByRole("button", { name: "New project" }));
  expect(press).toHaveBeenCalledTimes(1);
});

test("a loading button takes no taps", async () => {
  const press = jest.fn();
  await render(<Button loading onPress={press}>Save</Button>);
  await fireEvent.press(screen.getByRole("button"));
  expect(press).not.toHaveBeenCalled();
});

test("a checkbox keeps its own state", async () => {
  const change = jest.fn();
  await render(<Checkbox onCheckedChange={change}>Email me</Checkbox>);
  await fireEvent.press(screen.getByRole("checkbox", { name: "Email me" }));
  expect(change).toHaveBeenCalledWith(true);
  expect(screen.getByRole("checkbox")).toBeChecked();
});

test("a field names its input", async () => {
  await render(
    <Field invalid>
      <FieldLabel>Email</FieldLabel>
      <Input />
      <FieldMessage>Enter an email address.</FieldMessage>
    </Field>,
  );
  expect(screen.getByLabelText("Email")).toBeTruthy();
  expect(screen.getByRole("alert")).toHaveTextContent("Enter an email address.");
});
