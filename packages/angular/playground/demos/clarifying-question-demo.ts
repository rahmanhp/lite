import { booleanAttribute, Component, input } from "@angular/core";
import { ClarifyingQuestion } from "@/components/ui/clarifying-question";
import { chatDemo as c } from "@/content/chat-demo";

const { question, answers, questionSeveral, answersSeveral } = c.clarifying;

@Component({
  selector: "app-clarifying-question-demo",
  imports: [ClarifyingQuestion],
  host: { class: "contents" },
  template: `
    <form
      liteClarifyingQuestion
      [question]="multiple() ? questionSeveral : question"
      [answers]="[...(multiple() ? answersSeveral : answers)]"
      [multiple]="multiple()"
      [onSkip]="() => undefined"
    ></form>
  `,
})
export class ClarifyingQuestionDemo {
  readonly multiple = input(false, { transform: booleanAttribute });
  protected readonly questionSeveral = questionSeveral;
  protected readonly question = question;
  protected readonly answersSeveral = answersSeveral;
  protected readonly answers = answers;
}
