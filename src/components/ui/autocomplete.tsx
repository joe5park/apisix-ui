"use client";

import * as React from "react";
import { Input } from "./input";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

export interface AutocompleteProps extends Omit<React.ComponentProps<"input">, "onChange"> {
  options: string[];
  onValueChange?: (value: string) => void;
  variant?: "default" | "table";
}

export function Autocomplete({
  className,
  options,
  onValueChange,
  variant = "default",
  ...props
}: AutocompleteProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [inputValue, setInputValue] = React.useState("");
  const [filteredOptions, setFilteredOptions] = React.useState<string[]>(options);
  const inputRef = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const value = props.value !== undefined ? String(props.value) : inputValue;
    const filtered = options.filter(option =>
      option.toLowerCase().includes(value.toLowerCase())
    );
    setFilteredOptions(filtered);
  }, [inputValue, props.value, options]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setInputValue(value);
    onValueChange?.(value);
    setIsOpen(true);
  };

  const handleOptionClick = (option: string) => {
    setInputValue(option);
    onValueChange?.(option);
    setIsOpen(false);
  };

  const handleFocus = () => {
    setIsOpen(true);
  };

  const handleBlur = (e: React.FocusEvent) => {
    setTimeout(() => setIsOpen(false), 150);
  };

  return (
    <div style={{ position: "relative" }}>
      <Input
        ref={inputRef}
        variant={variant}
        className={className}
        value={props.value !== undefined ? props.value : inputValue}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onChange={handleInputChange}
        autoComplete="off"
        {...props}
      />
      {isOpen && filteredOptions.length > 0 && (
        <div
          style={{ position: "absolute", top: "100%", left: 0, width: "100%", zIndex: 10 }}
          className="bg-white border rounded shadow w-full p-0 max-h-60 overflow-auto"
        >
          {filteredOptions.map((option, index) => (
            <div
              key={index}
              className="px-3 py-2 cursor-pointer hover:bg-gray-100 text-sm"
              onMouseDown={e => e.preventDefault()}
              onClick={() => handleOptionClick(option)}
            >
              {option}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
