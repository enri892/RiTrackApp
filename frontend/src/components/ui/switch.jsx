"use client"

import * as React from "react"
import * as SwitchPrimitive from "@radix-ui/react-switch"

import { cn } from "@/lib/utils"

function Switch({
  className,
  ...props
}) {
  const isChecked = props.checked;

  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        "inline-flex shrink-0 items-center outline-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      style={{
        width: '48px',
        height: '28px',
        borderRadius: '9999px',
        backgroundColor: isChecked ? '#3b82f6' : '#333333',
        cursor: props.disabled ? 'not-allowed' : 'pointer',
        padding: '2px',
        transition: 'all 0.2s ease'
      }}
      {...props}>
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block"
        style={{
          width: '24px',
          height: '24px',
          borderRadius: '9999px',
          backgroundColor: '#ffffff',
          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
          transform: isChecked ? 'translateX(20px)' : 'translateX(0px)',
          transition: 'transform 0.2s ease'
        }}
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch }
