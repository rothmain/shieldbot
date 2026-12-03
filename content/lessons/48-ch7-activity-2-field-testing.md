## **Activity 2: Field Testing** 

In this activity, you will build and test indicator LEDs that will tell you if an object is detected without the help of the Serial Monitor.  This is handy if you are not near your computer, and you need to troubleshoot your IR detector circuits. 

You will also write a sketch to “sniff” for infrared interference from fluorescent lights.  Some fluorescent lights send signals that resemble the signal sent by your infrared LEDs.  The device inside a fluorescent light fixture that controls voltage for the lamp is called the _ballast_ . Some ballasts operate in the same frequency range of your IR detector,  causing the lamp to emit a 38.5 kHz infrared signal.  When using IR object detection for navigation, ballast interference can cause some bizarre BOE Shield-Bot behavior! 

#### **Adding LED Indicator Circuits** 

LED indicator circuits are similar to the ones you used with the whiskers.  Make sure to be careful about your cathodes and anodes when you connect them. 

#### **Parts List** 

- (2)  Red LEDs 

- (2)  Resistors, 220 Ω (red-red-brown) 

(misc) Jumper wires 

- Disconnect the programming and power cables. 

- Add the red LED circuits shown in the schematic to the BOE Shield, using the wiring diagram to help with parts placement. 

![](images/sb-p225-1.png)

![](images/sb-p225-2.png)

![](images/sb-p225-3.png)

### **Testing the System** 

There are quite a few components involved in this system, and this increases the likelihood of a wiring error.  That’s why it’s important to have a test sketch that shows you what the infrared detectors are sensing.  Use this sketch to verify that all the circuits are working before unplugging the BOE Shield-Bot from its programming cable. 

#### **Example Sketch – TestBothIrAndIndicators** 

- Reconnect the programming and power cables, and set the Power switch to 1. 

- Create, save, and run the sketch TestBothIrAndIndicators. 

- Verify that the speaker makes a clear, audible tone after the sketch loads. 

- Use the Serial Monitor to verify that the Arduino still receives a zero from each IR detector when an object is placed in front of it. 

- Verify that when you place an object in front of the left IR detector, the left (pin 8) red LED lights up. 

- Repeat that test for the right IR detector and pin 7 LED. 

```cpp
/*
* Robotics with the BOE Shield – TestBothIrAndIndicators
* Test both IR detection circuits with the Serial Monitor.  Displays 1 if
* the left IR detector does not detect an object, or 0 if it does.
* Also displays IR detector states with indicator LEDs.
*/
void setup()                                // Built-in initialization block
{
  tone(4, 3000, 1000);                      // Play tone for 1 second
  delay(1000);                              // Delay to finish tone
  pinMode(10, INPUT);  pinMode(9, OUTPUT);  // Left IR LED & Receiver
  pinMode(3, INPUT);  pinMode(2, OUTPUT);   // Right IR LED & Receiver
  pinMode(8, OUTPUT); pinMode(7, OUTPUT);   // Indicator LEDs
  Serial.begin(9600);                       // Set data rate to 9600 bps
}
void loop()                                 // Main loop auto-repeats
{
  int irLeft = irDetect(9, 10, 38000);      // Check for object on left
  int irRight = irDetect(2, 3, 38000);      // Check for object on right
  digitalWrite(8, !irLeft);                 // LED states opposite of IR
  digitalWrite(7, !irRight);
  Serial.print(irLeft);                     // Display 1/0 no detect/detect
  Serial.print("  ");                       // Display 1/0 no detect/detect
  Serial.println(irRight);                  // Display 1/0 no detect/detect
  delay(100);                               // 0.1 second delay
}
// IR Object Detection Function
int irDetect(int irLedPin, int irReceiverPin, long frequency)
{
  tone(irLedPin, frequency, 8);             // IRLED 38 kHz for at least 1 ms
  delay(1);                                 // Wait 1 ms
  int ir = digitalRead(irReceiverPin);      // IR receiver -> ir variable
  delay(1);                                 // Down time before recheck
  return ir;                                // Return 1 no detect, 0 detect
}
```

#### **Inside TestBothIrAndIndicators** 

After the two calls to the **`irDetect`** function, **`irLeft`** and **`irRight`** each store a 1 if an object is not detected, or 0 if an object is detected.  The sketch could have used an **`if…else`** statement to turn the indicator lights on/off depending on the value of **`irLeft`** and **`irRight`** . But, there are other ways! 

This approach uses the values of **`irLeft`** and **`irRight`** directly.  There’s only one catch: when (for example) **`irLeft`** stores 0, we want its red indicator LED to turn on, and if it stores 1, we want its LED to turn off.  Since 1 makes the indicator LED turn on and 0 turns it off,  using **`digitalWrite(8, irLeft)`** would give us the opposite of what we want.  So, the sketch uses the not operator ( **`!`** ) to invert the value that **`irLeft`** stores.  Now, **`digitalWrite(8, !irLeft)`** inverts the value of **`IrLeft`** so that when it stores a zero, the LED turns on, and when it stores 1, the LED turns off.  The same technique is applied for the right IR detector and indicator LED. 

**The Not (!) Operator  inverts all the binary values in a variable.** There’s more going on with **`digitalWrite(8, !irLeft)`** here than meets the eye.  You’re probably used to passing the **`digitalWrite`** function’s **_`value`_** parameter either **`HIGH`** (constant for 1) to turn the light on, or **`LOW`** (constant for 0) to turn the light off.  When you use variables, the **`digitalWrite`** function uses the variable’s rightmost binary digit: 1 to turn the light on, or 0 to turn the light off.  So, when **`irLeft`** is 0 (object detected) **`!irLeft`** changes its binary value 00000000 to 11111111.  It has a 1 in the rightmost digit, so the light turns on.  When **`irLeft`** is 1, it’s really binary 00000001. The **`!irLeft`** statement results in binary 11111110.  Rightmost digit is 0, so the light turns off. 

#### **Your Turn – Remote Testing and Range Testing** 

With the indicator LEDs working, you can now unplug the BOE Shield-Bot from its programming cable and test detection with a variety of objects.  Since certain objects reflect infrared better than others, the IR object detectors will be able to see some objects further away, and others only when very close. 

- Make sure the battery pack is connected to your Arduino and the BOE Shield’s Power switch is set to 1. 

- Unplug your BOE Shield-Bot from the programming cable, and test again with objects in the area where you plan to make it navigate. 

- Test the detection range with different colored objects.  What colors, materials, and surface textures can it detect only at closest range? What can it detect from farther away? 

### **Sniffing for IR Interference** 

You might have found that your BOE Shield-Bot said it detected something even though nothing was in range.  That may mean a nearby light is generating some IR light at a frequency close to 38.5 kHz.  It might also mean that direct sunlight streaming through a window is causing false detections.  If you try to have a BOE Shield-Bot contest or demonstration near one of these light sources, your infrared systems could end up performing very poorly!  So, before any public demo, make sure to check the prospective navigation area with this IR interference “sniffer” sketch ahead of time. 

The concept behind this sketch is simple: don’t transmit any IR through the IR LEDs, just monitor to see if any IR is detected.  If IR is detected, sound the alarm using the piezospeaker. 

**You can use a handheld remote for just about any piece of equipment to generate IR interference.** TVs, VCRs, CD/DVD players, and projectors all use the same type of IR detectors you have on your BOE Shield-Bot right now.  So, the remotes you use to control these devices all use the same kind of IR LED that’s on your BOE Shield-Bot to transmit messages to your TV, VCR, CD/DVD player, etc. All you’ll have to do to generate IR interference is point the remote at your BOE Shield-Bot and repeatedly press/release one of the remote’s buttons. 

#### **Example Sketch – IrInterferenceSniffer** 

With this sketch, your BOE Shield-Bot should play a tone, turn on its indicator LEDs, and display a warning in the Serial Monitor any time it detects infrared.  Again, since it’s not transmitting any IR, it means the 38 kHz infrared has to be coming from an outside source. 

- Create, save, and run the sketch IrInterferenceSniffer. 

- Test to make sure the BOE Shield-Bot sounds the alarm when it detects IR interference.  If you are in a classroom, you can do this with a separate BOE Shield-Bot that’s running TestBothIrAndIndicators.  Just point its IR LEDs into the IrInterferenceSniffer bot’s IR receivers.  If you don’t have a second BOE ShieldBot, just use a handheld remote for a TV, VCR, CD/DVD player, or projector. Simply point the remote at the BOE Shield-Bot and repeatedly press and release 

one of its buttons.  If the BOE Shield-Bot responds by sounding the alarm, you know your IR interference sniffer is working. 

```cpp
/*
* Robotics with the BOE Shield - IrInterferenceSniffer
* Test for external sources of IR interference.  If IR interference is
* detected: Serial Monitor displays warning, piezospeaker plays alarm,
* and indicator lights flash.
*/
void setup()                               // Built-in initialization block
{
  tone(4, 3000, 1000);                     // Play tone for 1 second
  delay(1000);                             // Delay to finish tone
  pinMode(10, INPUT);                      // Left IR Receiver
  pinMode(3, INPUT);                       // Right IR Receiver
  pinMode(8, OUTPUT);                      // Left indicator LED
  pinMode(7, OUTPUT);                      // Right indicator LED
  Serial.begin(9600);                      // Set data rate to 9600 bps
}
void loop()                                // Main loop auto-repeats
{
  int irLeft = digitalRead(10);            // Check for IR on left
  int irRight = digitalRead(3);            // Check for IR on right
  if((irLeft == 0) || (irRight == 0))      // If left OR right detects
  {
    Serial.println("IR interference!!!");  // Display warning
    for(int i = 0; i < 5; i++)             // Repeat 5 times
    {
      digitalWrite(7, HIGH);               // Turn indicator LEDs on
      digitalWrite(8, HIGH);
      tone(4, 4000, 10);                   // Sound alarm tone
      delay(20);                           // 10 ms tone, 10 between tones
      digitalWrite(7, LOW);                // Turn indicator LEDs off
      digitalWrite(8, LOW);
    }
  }
}
```

#### **Your Turn – Testing for Fluorescent Lights that Interfere** 

- Disconnect your BOE Shield-Bot from its programming cable, and point it at any fluorescent light near where you plan to operate it. 

- Especially if you get frequent alarms, turn off that fluorescent light before trying to use IR object detection under it. 

- If the source turns out to be sunlight streaming in through a window, close the blinds and retest, or move your obstacle course to a location that’s well away from the window. 

![](images/sb-p230-1.png)

**Always use this IrInterferenceSniffer to make sure that any area where you are using the BOE Shield-Bot is free of infrared interference.**
