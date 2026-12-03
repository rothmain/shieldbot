## **Activity 2: Build and Test LED Indicator Lights** 

Indicator lights give people a way to see a representation of what’s going on inside a device, or patterns of communication between two devices.  Next, you will build indicator lights to display the communication signals that the Arduino will send to the servos.  If you haven’t ever built a circuit before, don’t worry, this activity shows you how. 

### **Introducing the Resistor** 

A _resistor_ is a component that resists the flow of electricity.  This flow of electricity is called _current_ .  Each resistor has a value that tells how strongly it resists current flow.  This resistance value is called the _ohm_ . The sign for the ohm is the Greek letter omega: Ω.  (Later on you will see the symbol kΩ, meaning kilo-ohm, which is one thousand ohms.) 

This resistor has two wires (called _leads_ and pronounced “leeds”), one coming out of each end.  The ceramic case between the two leads is the part that resists current flow.  Most circuit diagrams use the jagged line symbol with a number label to indicate a resistor of a certain value, a 470 Ω resistor in this case.  This is called a _schematic symbol_ .  The part drawing on the right is used in some beginner-level texts to help you identify the resistors in your kit, and where to place them when you build circuits. 

The resistors in your parts kit have colored stripes that indicate what their resistance values are.  There is a different color combination for each resistance value.  For example, the color code for the 470 Ω resistor is yellow-violet-brown. 

There may be a fourth stripe that indicates the resistor’s tolerance. _tolerance_ is measured in percent, and it tells how far off the part’s true resistance might be from the labeled resistance.  The fourth stripe could be gold (5%), silver (10%) or no stripe (20%).  For the activities in this book, a resistor’s tolerance does not matter, but its value does. 

#### **Resistor Color Code Values** 

![](images/sb-p048-1.png)

Each color bar on the resistor's case corresponds to a digit, as listed in the table below. 

![](images/sb-p048-2.png)

Here’s how to find the resistor’s value, in this case proving that yellow-violet-brown is really 470 Ω: 

1. The first stripe is yellow, which means the leftmost digit is a 4. 

2. The second stripe is violet, which means the next digit is a 7. 

3. The third stripe is brown.  Since brown is 1, it means add one zero to the right of the first two digits. 

Yellow-Violet-Brown = 4-7-0 = 470 Ω. 

#### **Your Turn** 

- Use the table and picture above to figure out the color code for the 220 Ω resistors you will need for the indicator lights. 

### **Introducing the LED** 

A _diode_ is a one-way electric current valve, and a _light-emitting diode_ (LED) emits light when current passes through it.  Since an LED is a one-way current valve, you have to make sure to connect it the right way for it to work as intended. 

An LED has two terminals: the _anode_ and the _cathode_ . The anode lead is labeled with the plus-sign (+) in the part drawing, and it is the wide part of the triangle in the schematic symbol.  The cathode lead is the pin labeled with a minus-sign (-), and it is the line across the point of the triangle in the schematic symbol. 

When you build an LED circuit, you will have to make sure the anode and cathode leads are connected to the circuit properly. You can tell them apart by the shape of the LED’s plastic case.  Look closely at the case—it’s mostly round, but there is a small flat spot right near one of the leads, and that tells you it’s the cathode. Also note that the LED’s leads are different lengths.  Usually, the shorter lead is connected to the cathode. 

![](images/sb-p049-1.png)

**Always check the LED’s plastic case.** Usually, the longer lead is connected to the LED’s anode, and the shorter lead is connected to its cathode. But sometimes the leads have been clipped to the same length, or a manufacturer does not follow this convention.  So, it’s best to always look for the flat spot on the case.  If you plug an LED in backwards, it will not hurt it, but it won’t emit light until you plug it in the right way. 

### **Introducing the Prototyping Area** 

On your Board of Education Shield (and also in the next illustration), the white board with lots of square sockets in it is called a _solderless breadboard_ .  This breadboard has 17 rows of sockets. In each row, there are two five-socket groups separated by a trench in the middle. All the sockets in a 5-socket group are connected together underneath with a conductive metal clip. So, two wires plugged into the same 5-socket group make electrical contact. This is how you will connect components, such as an LED and resistor, to build circuits. Two wires in the same row on opposite sides of the center trench will not be connected. 

![](images/sb-p049-2.png)

_Need to connect two or more leads or wires together? Just plug them into the same row of five sockets._ 

The prototyping area also has black sockets along the top, bottom, and left. 

**Top:** these sockets have three supply voltages for the breadboard: 3.3 V, Vin (input voltage from either battery pack or programming cable), and 5 V. 

**Bottom-left:** The first six sockets along the bottom-left are ground terminals, labeled GND; think of them as a supply voltage that’s 0 V.  Collectively, the 3.3V, Vin (voltage-in), 5V and GND are called the _power terminals_ , and they will be used to supply your circuits with electricity. 

**Bottom-right:** The ANALOG IN sockets along the bottom-right are for measuring variable voltages; these connect to the Arduino module’s ANALOG IN sockets. 

**Left:** The DIGITAL sockets on the left have labels from 0 to 13.  You will use these to connect your circuit to the Arduino module’s digital input/output pins. 

Digital and analog pins are the small pins on the Arduino module’s Atmel microcontroller chip.  These pins electrically connect the microcontroller brain to the board. 

![](images/sb-p050-1.png)

A sketch can make the digital pins send high (5 V) or low (0 V) signals _to_ circuits. In this chapter, we’ll do that to turn lights on and off. A sketch can also make a digital pin monitor high or low signals coming _from_ a circuit; we’ll do that in another chapter to detect whether a contact switch has been pressed or released. 

A sketch can also measure the voltages applied to analog pins; we’ll do that to measure light with a phototransistor circuit in another chapter. 

### **LED Test Circuit** 

#### **Parts List** 

- (2) LEDs – Red 

- (2) Resistors,  220 Ω (red-red-brown) 

- (3) Jumper wires 

###### **Always disconnect power to your board before building or modifying circuits!** 

1. Set the BOE Shield’s Power switch to 0. 

2. Disconnect the programming cable and battery pack. 

#### **Building the LED Test Circuits** 

The image below shows the indicator LED circuit schematic on the left, and a wiring diagram example of the circuit built on your BOE Shield’s prototyping area on the right. 

- Build the circuit shown below. If you are new to building circuits, try to follow the wiring diagram exactly. 

- Make sure your LED cathode leads are connected to GND. Remember, the cathode leads are the shorter pins that are closer to the flat spot on the LED’s plastic case. Each cathode lead should be plugged into the same 5-socket row as the wires that run to the GND sockets. 

![](images/sb-p051-1.png)

- Make sure that each longer anode lead is connected to the same 5-socket row as a resistor lead. 

The next picture will give you an idea of what is going on when you program the Arduino to control the LED circuit.  Imagine that you have a 5 volt (5 V) battery. The Board of Education Shield has a device called a _voltage regulator_ that supplies 5 volts to the sockets labeled 5V. When you connect the anode end of the LED circuit to 5 V, it’s like connecting it to the 

![](images/sb-p052-1.png)

positive terminal of a 5 V battery.  When you connect the circuit to GND, it’s like connecting to the negative terminal of the 5 V battery. 

![](images/sb-p052-2.png)

On the left side of the picture, one LED lead is connected to 5 V and the other to GND. So, 5 V of electrical pressure causes electrons to flow through the circuit (electric current), and that current causes the LED to emit light.  The circuit on the right side has both ends of the LED circuit connected to GND.  This makes the voltage the same (0 V) at both ends of the circuit. No electrical pressure = no current = no light. 

You can connect the LED to a digital I/O pin and program the Arduino to alternate the pin’s output voltage between 5 V and GND.  This will turn the LED light on/off, and that’s what we’ll do next. 

**Volts is abbreviated V** . When you apply voltage to a circuit, it’s like applying electrical pressure. By convention, 5 V means “5 V higher than ground.” Ground, often abbreviated GND, is considered 0 V. 

**Ground is abbreviated GND.** The term ground originated with electrical systems where this connection is actually a metal rod that has been driven into the ground.  In portable electronic devices, ground is commonly used to refer to connections that go to the battery supply’s negative terminal. 

**Current** refers to the rate at which electrons pass through a circuit. You will often see measurements of current expressed in amps, which is abbreviated A.  The currents you will use here are measured in thousandths of an amp, or milliamps.  For example, 10.3 mA passes through the circuit shown previously. 

### **How a Sketch Makes the LED Turn On and Off** 

Let’s start with a sketch that makes the LED circuit connected to digital pin 13 turn on/off. First, your sketch has to tell the Arduino to set the direction of pin 13 to output, using the **`pinMode`** function: **`pinMode(`** **_`pin`_** **`,`** **_`mode`_** **`)`** .  The **_`pin`_** parameter is the number of a digital I/O pin, and **_`mode`_** must be either **`INPUT`** or **`OUTPUT`** . 

```cpp
void setup()            // Built-in initialization block
{
  pinMode(13, OUTPUT);  // Set digital pin 13 -> output
}
```

Now that digital pin 13 is set to output, we can use **`digitalWrite`** to turn the LED light on and off.  Take a look at the next picture.  On the left, **`digitalWrite(13, HIGH)`** makes the Arduino’s microcontroller connect digital pin 13 to 5 V, which turns on the LED.  On the right, it shows how **`digitalWrite(13, LOW)`** makes it connect pin 13 to GND (0 V) to turn the LED off. 

###### `digitalWrite(13, HIGH);` 

###### `digitalWrite(13, LOW);` 

![](images/sb-p053-1.png)

![](images/sb-p053-2.png)

Here’s the **`loop`** function from the next sketch.  First, **`digitalWrite(13, HIGH)`** turns the light on, **`delay(500)`** keeps it on for a half-second. Then **`digitalWrite(13, LOW)`** turns it off, and that’s also followed by **`delay(500)`** .  Since it’s inside the **`loop`** function’s block, the statements will repeat automatically.  The result?  The light will flash on/off once every second. 

```cpp
void loop()                // Main loop auto-repeats
{
  digitalWrite(13, HIGH);  // Pin 13 = 5 V, LED emits light
  delay(500);              // ..for 0.5 seconds
  digitalWrite(13, LOW);   // Pin 13 = 0 V, LED no light
  delay(500);              // ..for 0.5 seconds
}
```

#### **Example Sketch: HighLowLed** 

- Reconnect the programming cable to your board. 

- Create and save the HighLowLed sketch, and run it on your Arduino. 

- Verify that the pin 13 LED turns on and off, once every second. (You may see the LED flicker a few times before it settles down into a steady blinking pattern. This happens when reprogramming the Arduino.) 

![](images/sb-p054-1.png)

![](images/sb-p054-2.png)

### **Introducing the Timing Diagram** 

A _timing diagram_ is a graph that relates a signal's high and low stages to time.  This timing diagram shows you a 1000 ms slice of the **`HIGH`** (5 V) and **`LOW`** (0 V) signals from the sketch HighLowLed.  Can you see how **`delay(500)`** is controlling the blink rate? 

![](images/sb-p054-3.png)

#### **Your Turn – Experiment with the Blink Rates and Both LEDs** 

How would you make the LED blink twice as fast?   How about reducing the **`delay`** function’s ms parameters by half? 

- Try modifying your sketch to use **`delay(250)`** . Don’t forget to change it in both places! 

- How far can you reduce the delay before it just looks like the LED is dim instead of blinking on/off? Try it! 

Blinking the pin 12 LED is a simple matter of changing the **_`pin`_** parameter in the **`pinMode`** and two **`digitalWrite`** function calls. 

- Modify the sketch so that **`pinMode`** in the **`setup`** function uses pin 12 instead of pin 13. 

- Also modify both **`digitalWrite`** statements in the **`loop`** function to use pin 12. 

- Run it, and make sure the pin 12 LED blinks. 

- Make both LEDs blink at the same time, by adding statements to the sketch using **`pinMode`** twice: 

```cpp
pinMode(13, OUTPUT);  // Set digital pin 13 -> output
pinMode(12, OUTPUT);  // Set digital pin 12 -> output
```

- ….and using **`digitalWrite`** four times: 

```cpp
digitalWrite(13,  HIGH);  // Pin 13  = 5 V, LED emits light

digitalWrite(12,  HIGH);  // Pin 12  = 5 V, LED emits light
delay(500);               // ..for  0.5 seconds
digitalWrite(13,  LOW);   // Pin 13  = 0 V, LED no light
digitalWrite(12,  LOW);   // Pin 12  = 0 V, LED no light
delay(500);               // ..for  0.5 seconds
```

- Run the modified sketch. Do both LEDs blink on and off together? 

How would you modify the sketch again to turn one LED on while the other turns off? One circuit will need to receive a **`HIGH`** signal while the other receives a **`LOW`** signal. 

- Try it!
