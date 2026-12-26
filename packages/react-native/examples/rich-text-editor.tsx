import { useState } from "react";
import { RichText, RichTextEditor } from "@/components/ui/rich-text-editor";

const [html, setHtml] = useState("");

<RichTextEditor aria-label="Description" value={html} onValueChange={setHtml} placeholder="Write something" />

{/* The saved text on another screen */}
<RichText html={html} />
