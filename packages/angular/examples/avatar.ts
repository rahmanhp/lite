import { Component } from "@angular/core";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

@Component({
  selector: "app-example",
  imports: [Avatar, AvatarFallback, AvatarImage],
  template: `
    <span liteAvatar [size]="40">
      <img liteAvatarImage [src]="user.photo" [alt]="user.name" />
      <span liteAvatarFallback>AP</span>
    </span>
  `,
})
export class Example {}
