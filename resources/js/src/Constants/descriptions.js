const descriptions = {
    number_of_options: "Number of options to display in the shopping cart.",
    label_as:
        // eslint-disable-next-line
        "Identify how you want the quote labeled in the checkout process. A common choice is “Freight”, “LTL Freight”, \
		or “Shipping”. Entering the carrier’s name is also common.",
    show_delivery_estimate:
        "When checked, the carrier’s estimated transit time will be displayed.",
    rating_method1: "Display a least expensive option.",
    rating_method2:
        "Displays a list of specified number of least expensive options.",
    rating_method3:
        "Displays a single rate based on an average of a specified number of least expensive options.",
    handling_fee:
        // eslint-disable-next-line
        "Increases the amount of each returned quote by a specified amount prior to displaying it/them in \
	the shopping cart. The number entered will be interpreted as dollars and cents unless it is followed by a %sign. \
	For example, entering 5.00 will cause $5.00 to be added to the quotes. Entering 5.00% will cause each quote to be \
	multiplied by 1.05 (= 1 + 5%).",
    quote_lift_gate:
        " When checked, every quote will include the carrier’s lift gate delivery fee.",
    offer_lift_gate:
        // eslint-disable-next-line
        "When checked, an additional option will be presented to the shopper that will include the lift \
	gate delivery fee. The shopper will be able to choose between options that exclude or include lift gate delivery.",
    include_lift_gate_delivery:
        // eslint-disable-next-line
        "When checked, if a residential delivery address is detected the lift gate delivery\
	fee will be included in the shipping rate estimate. In such cases, the option to Offer lift gate delivery as an \
	option will be suppressed, even if enabled. Enabling both the Offer lift gate delivery as an option setting and \
	the Include lift gate delivery when residential delivery is detected setting allows commercial customers to choose \
	 whether or not lift gate service is needed while always requiring it for residential customers.",
    quote_limited_access:
        "When checked, every quote will include the carrier’s limited access delivery fee.",
    offer_limited_access:
        // eslint-disable-next-line
        "When checked, an additional option will be presented to the shopper that will include the limited \
        access delivery fee. The shopper will be able to choose between options that exclude or include limited access delivery.",
    quote_appointment_delivery:
        " When checked, every quote will include the carrier’s appointment delivery fee.",
    offer_appointment_delivery:
        // eslint-disable-next-line
        "When checked, an additional option will be presented to the shopper that will include the appointment \
	 delivery fee. The shopper will be able to choose between options that exclude or include appointment delivery.",
};

export default descriptions;
