

const Container = ({ children, className = "" }) => {
  const hasMaxWidth = /(^|\s)!?max-w-/.test(className);

  return (
    <div
      className={`mx-auto min-w-0 w-full overflow-x-clip px-3.5 sm:px-6 lg:px-8 ${
        hasMaxWidth ? "" : "max-w-full 2xl:max-w-[1474px]"
      } ${className}`}
    >
      {children}
    </div>
  );
};

export default Container