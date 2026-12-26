import { useState } from "react";
import { Queue } from "@/components/ui/queue";

const [items, setItems] = useState([{ id: "1", text: "Check it on a small phone too" }]);

<Queue items={items} onItemsChange={setItems} onSendNow={send} onEdit={edit} />
