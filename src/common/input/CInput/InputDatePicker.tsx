import { CForm, CInput, CLabel } from "@coreui/react";
import React from "react";
import DatePicker, { registerLocale } from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import vi from "date-fns/locale/vi";
registerLocale("vi", vi);

// Custom Input Component with ForwardRef and Callback for innerRef
const Input = React.forwardRef<HTMLInputElement, any>((props, ref) => {
  const { onChange, placeholder, value, id, onClick } = props;

  return (
    <CInput
      onChange={onChange}
      placeholder={placeholder}
      value={value}
      id={id}
      onClick={onClick}
      innerRef={(node: HTMLInputElement | null) => {
        if (typeof ref === 'function') {
          ref(node);
        } else if (ref) {
          (ref as React.MutableRefObject<HTMLInputElement | null>).current = node;
        }
      }} // Use callback to handle ref correctly
    />
  );
});

Input.displayName = "DatePickerCustomInput"; // Set displayName for better debugging

const InputDatePicker = (props: any) => {
  const { field, label, maxDate, minDate, placeholder, required } = props;
  const { name, value } = field;

  const handleChange = (dateValue: Date | null) => {
    const changeEvent = {
      target: {
        name: name,
        value: dateValue,
      },
    };
    field.onChange(changeEvent);
  };

  return (
    <CForm>
      <CLabel htmlFor={name}>
        <div>
          {label} <span style={{ color: "red" }}>{required}</span>
        </div>
      </CLabel>
      <DatePicker
        {...field}
        selected={value} // Use controlled component value
        maxDate={maxDate}
        minDate={minDate}
        onChange={handleChange}
        locale="vi"
        customInput={<Input />} // Use the custom input component with forwardRef
        placeholderText={placeholder}
        dateFormat="dd/MM/yyyy"
        peekNextMonth
        showMonthDropdown
        showYearDropdown
        dropdownMode="select"
      />
    </CForm>
  );
};

InputDatePicker.propTypes = {};

export default InputDatePicker;
