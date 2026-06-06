import { Message } from "@/lib/types";
import ImpactCard from "./ImpactCard";

interface Props {
  message: Message;
}

export default function ChatBubble({ message }: Props) {
  const isUser = message.role === "user";
  const displayText = message.text || message.content;

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"} mb-3`}>
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
          isUser
            ? "bg-green-600 text-white rounded-br-md"
            : "bg-white border border-gray-200 text-gray-800 rounded-bl-md"
        }`}
      >
        {!isUser && (
          <div className="flex items-center gap-2 mb-1">
            <span className="text-lg">🌱</span>
            <span className="text-xs font-semibold text-gray-500">Carbon Advisor</span>
          </div>
        )}
        <p className="whitespace-pre-wrap">{displayText}</p>
        {message.impact && (
          <div className="mt-3">
            <ImpactCard impact={message.impact} />
          </div>
        )}
      </div>
    </div>
  );
}
