import { Component } from "@angular/core";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

@Component({
  selector: "app-example",
  imports: [Button, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle],
  template: `
    <div liteCard>
      <div liteCardHeader>
        <h3 liteCardTitle>Starter</h3>
        <p liteCardDescription>For small teams getting started.</p>
      </div>
      <div liteCardContent>…</div>
      <div liteCardFooter>
        <button liteButton size="sm">Choose plan</button>
      </div>
    </div>
  `,
})
export class Example {}
