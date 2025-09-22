"use client";

import { cn } from "~/lib/utils";
import React from "react";
import { toast as sourceToast } from "sonner";

type ToastType = "success" | "error" | "warning";

type ToastProps = {
    id?: string;
    type?: ToastType;
    message: React.ReactNode;
	dismissable?: boolean;
};


export const toast = ({
    id = crypto.randomUUID(),
    type = "success",
    message,
	dismissable = true
}: ToastProps) => {
    const icon = getToastIcon(type);

    sourceToast(
        <div className="w-full py-1 flex justify-between">
            <div className="flex">
                <div className="flex-shrink-0">{icon}</div>
                <div className="ms-3">
                    <p className="mt-0.5 text-sm font-medium">
                        {message ?? "Il y'a eu une erreur"}
                    </p>
                </div>
            </div>
            {dismissable && (
				<div className="ms-auto ml-2">
                <button
                    type="button"
                    id="dismiss-btn"
                    className="mt-1 inline-flex flex-shrink-0 justify-center items-center size-4 rounded-lg opacity-50 hover:opacity-100 focus:outline-none focus:opacity-100"
					onClick={() => sourceToast.dismiss(id)}
                >
                    <span className="sr-only">Fermer</span>
                    <svg
                        className="flex-shrink-0 size-4"
                        xmlns="http://www.w3.org/2000/svg"
                        width="24"
                        height="24"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M18 6 6 18"></path>
                        <path d="m6 6 12 12"></path>
                    </svg>
                </button>
            </div>
			)}
        </div>,
        { id }
    );
};

function getToastIcon(type: ToastType): React.ReactElement {
    return (
        <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn({
                "fill-red-400 stroke-muted": type === "error",
                "fill-amber-400 stroke-muted": type === "warning",
                "fill-green-400 stroke-muted": type === "success",
            })}
        >
            {type === "error" ? (
                <>
                    <circle cx="12" cy="12" r="10" />
                    <path d="m15 9-6 6" />
                    <path d="m9 9 6 6" />
                </>
            ) : type === "warning" ? (
                <>
                    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
                    <path d="M12 9v4" />
                    <path d="M12 17h.01" />
                </>
            ) : (
                <>
                    <circle cx="12" cy="12" r="10" />
                    <path d="m9 12 2 2 4-4" />
                </>
            )}
        </svg>
    );
}
