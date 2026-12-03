## **Activity 1: Build and Test the Whiskers** 

Remember subsystem testing? First, we’ll build the whiskers circuits and write code to check their input states before using them in navigation sketches. 

### **Whisker Circuit and Assembly** 

- Gather the whisker hardware in the parts list. 

- Disconnect power from your board and servos. 

#### **Parts List** 

- (2)  whisker wires 

- (2)  7/8″ pan head 4-40 Phillips screws 

- (2)  ½″ round spacer 

- (2)  Nylon washers,  size #4 

- (2)  3-pin m/m headers 

- (2)  resistors, 220 Ω (red-red-brown) 

- (2) resistors, 10 kΩ (brown-black-orange) 

- (misc) jumper wires 

#### **Building the Whiskers** 

- Remove the LED circuits that were used as signal monitors while testing the servo navigation. 

- Remove the two front screws that hold your board to the front standoffs. 

- Thread a Nylon washer and then a ½″ round spacer on each of the 7/8″ screws. 

- Attach the screws through the holes in your board and into the standoffs below, but do not tighten them all the way yet. 

- Slip the hooked ends of the whisker wires around the screws, one above a washer and the other below a washer, positioning them so they cross over each other without touching. 

![](images/sb-p149-1.png)

- Tighten the screws into the standoffs. 

- Use the 220 Ω resistors (red-red-brown) to connect digital pins 5 and 7 to their corresponding 3-pin headers. 

- Use the 10 kΩ resistors (brown-black-orange) to connect 5 V to each 3-pin header. 

- Make sure to adjust each whisker so that it is close to, but not touching, the 3-pin header on the breadboard.  A distance of about 1/8″ (3 mm) is about right. 

![](images/sb-p150-1.png)

![](images/sb-p150-2.png)

### **How Whisker Switches Work** 

The whiskers are connected to ground (GND) because the plated holes at the outer edge of the board are all connected to GND.  The metal standoffs and screws provide the electrical connection to each whisker. 

Since each whisker is connected to digital I/O, the Arduino can be programmed to detect which voltage is applied to each circuit, 5 V or 0 V.  First, set each pin to input mode with **`pinMode(`** **_`pin`_** **`,`** **_`mode`_** **`)`** , and then detect the pin’s state, **`HIGH`** or **`LOW`** , with the function **`digitalRead(`** **_`pin`_** **`)`** . 

Take a look at the figure below.  On the left, the circuit applies 5 V when the whisker is not pressed, so **`digitalRead(7)`** returns 1 ( **`HIGH`** ).  On the right, the circuit applies 0 V when the whisker is pressed, so **`digitalRead(7)`** returns 0 ( **`LOW`** ). 

Most importantly, your sketch can store the return values in variables,  such as **`wLeft`** and **`wRight`** , and then use them to trigger actions or make decisions.  The next example sketch will demonstrate how. 

![](images/sb-p151-1.png)

![](images/sb-p151-2.png)

**Switch Lingo:** Each whisker is both the mechanical extension and the ground electrical connection of a normally open (off until pressed) momentary (on only while pressed) single-pole (one set of electrical contact points), single-throw (only one position conducts) switch. 

### **Testing the Whiskers** 

The next sketch tests the whiskers to make sure they are functioning properly, by displaying the binary values returned by **`digitalRead(7)`** and **`digitalRead(5)`** .  This way, you can press each whisker against its 3-pin header on the breadboard, and see if the Arduino’s digital pin is sensing the electrical contact. 

When neither whisker is pressed up against its 3-pin header, you can expect your Serial Monitor to display two columns of 1’s, one for each whisker. If you press just the right whisker, the right column should report 0, and the display should read 10.  If you press just the left whisker, the left column should report 1 and the display should read 01.  Of course, if you press both whiskers, it should display 00. 

![](images/sb-p152-1.png)

![](images/sb-p152-2.png)

![](images/sb-p152-3.png)

_No whiskers pressed Right whisker pressed Left whisker pressed_ 

**Active-low Output** : The whisker circuits are wired for active-low output, which means that they each send a low signal when they are pressed (active) and a high signal when they are not pressed.  Since **`digitalRead`** returns 0 for a low signal and 1 for a high signal, 0 is what tells your sketch that a whisker is pressed, and 1 tells it that a whisker is not pressed. 

- Create, save, and run TestWhiskers on your Arduino. 

- Reconnect the USB cable and set the 3-position switch to position 1. 

- As soon as the sketch is finished loading, open the Serial Monitor. 

- Leave the USB cable connected so that the Arduino can send serial messages to the Serial Monitor. 

#### **Example Sketch: DisplayWhiskerStates** 

```cpp
/*
 * Robotics with the BOE Shield - DisplayWhiskerStates
 * Display left and right whisker states in Serial Monitor.
 * 1 indicates no contact; 0 indicates contact.
 */ 

void setup()                                 // Built-in initialization block
{ 
  tone(4, 3000, 1000);                       // Play tone for 1 second
  delay(1000);                               // Delay to finish tone
  pinMode(7, INPUT);                         // Set right whisker pin to input
  pinMode(5, INPUT);                         // Set left whisker pin to input  

  Serial.begin(9600);                        // Set data rate to 9600 bps
}  
 
void loop()                                  // Main loop auto-repeats
{                                            
  byte wLeft = digitalRead(5);               // Copy left result to wLeft  
  byte wRight = digitalRead(7);              // Copy right result to wRight

  Serial.print(wLeft);                       // Display left whisker state 
  Serial.println(wRight);                    // Display right whisker state

  delay(50);                                 // Pause for 50 ms
}
```

- Look at the values displayed in the Serial Monitor.  With no whiskers pressed, it should display 11, indicating 5 V is applied to both digital inputs (5 and 7). 

- Press the right whisker into its three-pin header, and note the values displayed in the Serial Monitor.  It should now read 10. 

- Release the right whisker and press the left whisker into its three-pin header, and note the value displayed in the Serial Monitor again.  This time it should read 01. 

- Press both whiskers against both three-pin headers.  Now it should read 00. 

- If the whiskers passed all these tests, you’re ready to move on.  If not, check your sketch and circuits for errors. 

**These steps are important!** Seriously, you’ve got to make sure your circuit and code pass these tests before continuing.  The rest of the examples in this chapter rely on the whiskers working correctly.  If you haven’t tested and corrected any errors, the rest of the examples won’t work. 

#### **How DisplayWhiskerStates Works** 

In the **`setup`** function, **`pinMode(7, INPUT)`** and **`pinMode(5, INPUT)`** set digital pins 7 and 5 to input so they can monitor the voltages applied by the whisker circuits. 

```cpp
pinMode(7, INPUT);  // Set right whisker pin to input
pinMode(5, INPUT);  // Set left whisker pin to input
```

In the **`loop`** function, each call to **`digitalRead`** returns a 0 if the whisker is pressed or 1 if it is not.  Those values get copied to variables named **`wLeft`** and **`wRight`** , which are short for whisker-left and whisker-right. 

```cpp
byte wLeft = digitalRead(5);   // Copy left result to wLeft
byte wRight = digitalRead(7);  // Copy right result to wRight
```

Next, **`Serial.print`** displays the value of **`wLeft`** to the Serial Monitor, and **`Serial.println`** displays the value of **`wRight`** and a carriage return. 

```cpp
Serial.print(wLeft);     // Display left whisker state
Serial.println(wRight);  // Display right whisker state
```

Before the next repetition of the **`loop`** function, there’s a **`delay(50)`** .  This slows down the number of messages the Serial Monitor receives each second.  Although it’s probably not needed, we leave it in to prevent possible _computer buffer overruns_ (too much data to store) for older hardware and certain operating systems. 

#### **Your Turn – Nesting Function Calls** 

Your sketch doesn’t actually need to use variables to store the values from **`digitalRead`** . Instead, the (1 or 0) value that **`digitalRead`** returns can be used directly by nesting the function call inside **`Serial.print`** and sending its return value straight to the Serial Monitor.  In that case, your **`loop`** function would look like this: 

```cpp
void loop()                        // Main loop auto-repeats
{
  Serial.print(digitalRead(5));    // Display wLeft
  Serial.println(digitalRead(7));  // Display wRight
  delay(50);                       // Pause for 50 ms
}
```

- Replace the **`loop`** function with the one above, load the sketch, and test the whiskers to verify that it functions the same.
