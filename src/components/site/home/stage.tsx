import { CheckCircleStrokeIcon, CancelStrokeIcon } from "@liteds/icons-react";
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Chart } from "@/components/ui/chart";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { en as copy } from "@/content/en";

const t = copy.home.stage;
const VISITORS = [42, 68, 52, 84, 72, 98].map((value, i) => ({ label: String(i + 1), value }));

/**
 * Figma `Stage`: three cards built from real Lite components on `primary-subtle`. Every control works (type, tick,
 * toggle) and has a name, but nothing is sent anywhere: it is a demo, not a form.
 */
export function Stage() {
  return (
    <figure aria-label={t.label} className="m-0">
      <div className="grid items-start gap-7 rounded-xl bg-primary-subtle px-5 py-10 md:grid-cols-2 md:px-10 lg:grid-cols-3 lg:px-14 lg:pt-16 lg:pb-18"
      >
        <Card variant="elevated" className="gap-5 p-7 lg:mt-4">
          <div className="flex flex-col gap-2">
            <p className="text-h5 text-fg">{t.signIn.title}</p>
            <p className="text-small text-fg-muted">{t.signIn.text}</p>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="stage-email" className="text-small font-medium text-fg">
              {t.signIn.email}
            </label>
            <Input id="stage-email" type="email" placeholder={t.signIn.placeholder} aria-describedby="stage-email-hint" />
            <p id="stage-email-hint" className="text-caption text-fg-muted">
              {t.signIn.hint}
            </p>
          </div>
          <label className="flex cursor-pointer items-center gap-2 text-small text-fg">
            <Checkbox defaultChecked />
            {t.signIn.remember}
          </label>
          <Button size="lg">{t.signIn.submit}</Button>
        </Card>

        <Card variant="elevated" className="hidden gap-4 p-7 md:flex lg:mt-20">
          <div className="flex items-center justify-between">
            <p className="text-small text-fg-muted">{t.stats.title}</p>
            <Badge variant="secondary">{t.stats.period}</Badge>
          </div>
          <p className="text-h1 text-fg">{t.stats.value}</p>
          <div className="flex items-center gap-2">
            <Badge variant="success">{t.stats.change}</Badge>
            <span className="text-caption text-fg-muted">{t.stats.compare}</span>
          </div>
          <Chart title={t.stats.chart} series={t.stats.legend} data={VISITORS} className="max-w-none" />
        </Card>

        <Card variant="elevated" className="hidden gap-4 p-7 lg:flex">
          <p className="text-h5 text-fg">{t.settings.title}</p>
          <div className="flex flex-col gap-3">
            {t.settings.toggles.map((label, i) => (
              <label key={label} className="flex cursor-pointer items-center gap-2.5 text-small text-fg">
                <Switch defaultChecked={i !== 1} />
                {label}
              </label>
            ))}
          </div>
          <div className="flex items-center gap-3 border-t border-line pt-4">
            <AvatarGroup>
              <Avatar size={24}>
                <AvatarFallback>AP</AvatarFallback>
              </Avatar>
              <Avatar size={24}>
                <AvatarFallback>RH</AvatarFallback>
              </Avatar>
              <AvatarGroupCount className="size-6">+3</AvatarGroupCount>
            </AvatarGroup>
            <span className="text-caption text-fg-muted">{t.settings.people}</span>
          </div>
          <Progress value={60} label={t.settings.upload} />
          <div className="flex items-center gap-2.5 rounded-md bg-success-subtle px-3 py-2.5 text-small font-medium text-fg">
            <CheckCircleStrokeIcon aria-hidden="true" className="size-4.5 text-success" />
            <span className="flex-1">{t.settings.saved}</span>
            <CancelStrokeIcon aria-hidden="true" className="size-4 text-fg-muted" />
          </div>
        </Card>
      </div>
    </figure>
  );
}
