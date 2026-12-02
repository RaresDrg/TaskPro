type Props = {
  className?: string;
  type: "button" | "submit";
  text: string;
  isDisabled?: boolean;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onFocus?: () => void;
  onTouchStart?: () => void;
};

const FormButton = (props: Props) => {
  const { className, type, text, isDisabled, ...handlers } = props;

  return (
    <button
      className={className}
      type={type}
      disabled={isDisabled}
      {...handlers}
    >
      {text}
    </button>
  );
};

export default FormButton;
