## **Activity 2: BOE Shield-Bot Shadow Vehicle** 

For a BOE Shield-Bot to follow a leader-object, it has to know the rough distance to the leader.  If the leader is too far away, the sketch has to be able to detect that and move the BOE Shield-Bot forward.  Likewise, if the leader is too close, the sketch has to detect that and move the BOE Shield-Bot backward.  The purpose of the sketch is to make the BOE ShieldBot maintain a certain distance between itself and the leader-object. 

![](images/sb-p254-1.png)

### **Some Control System Vocabulary** 

When a machine is designed to automatically maintain a measured value, it generally involves a _control system_ .  The value that the system is trying to maintain is called the _set point_ .  Electronic control systems often use a _processor_ to take sensor measurements and respond by triggering mechanical _actuators_ to return the machine to the set point. 

Our machine is the BOE Shield-Bot. The measured value we want it to maintain is the distance to the leader-object, with a set point of 2 (for zone 2).  The machine’s processor is the Arduino.  The IR LED/receiver pairs are the sensors that take distance value measurements to the leader-object. If the measured distance is different from the set-point distance, the servos are the mechanical actuators that rotate to move the BOE Shield-Bot forward or backward as needed. 

### **A Look Inside Proportional Control** 

_Closed loop_ control—repeatedly measuring a value and adjusting output in proportion to error for maintaining a set point—works very well for the BOE Shield-Bot shadow vehicle. In fact, the majority of the control loop shown in the diagram below reduces to just one line of code in a sketch.  This block diagram describes the proportional control process that the BOE Shield-Bot will use to control the wheel speed based on detection distance measured with the IR LED/receiver pairs. 

![](images/sb-p255-1.png)

This block diagram could apply to either the left IR distance sensor and servo output or the right.  In fact, your code will maintain two identical control loops, one for each side of the BOE Shield-Bot. Let’s walk through this example. 

In the upper left, the set point = 2; we want the BOE Shield-Bot to maintain a zone-2 distance between itself and its leader-object.  Below that, the measured distance is zone 4, so the leader-object is too far away. The arrows towards the symbols in the circle (called a _summing junction_ )  indicate that you add (+) the set point and subtract (-) the measured distance together to get the _error_ , in this case  2 – 4 = -2. 

Next, the error value feeds into the top square—an _operator block_ .  This block shows that the error gets multiplied by -50, a _proportionality constant_ (Kp). In this example, the operator block gives us -2 × -50 = 100, so 100 is the output.  In a sketch, this output value gets passed to the **`maneuver`** function. It turns the servo full speed forward to move the BOE Shield bot closer to the leader-object. 

The next block diagram shows another example.  This time, the measured distance is 1, meaning the leader-object is too close.  So, the error is 1, and 1×–50 = -50.  Passing -50 to the maneuver function turns the servo half-speed in reverse, backing the BOE Shield-Bot away from the leader-object. 

![](images/sb-p256-1.png)

The next time through the loop, the measured distance might change, but that’s okay. Regardless of the measured distance, this control loop will calculate a value that will cause the servo to move to correct any error.  The correction is always _proportional_ to the error. The two calculations involved: 

_set point – measured distance = error;  error x Kp = output for maneuver_ 

…can be easily combined and re-ordered into one expression for your sketch: 

_Output for maneuver   = (Distance set point – Measured distance) x Kp_ 

If you want to take a look at the sketch in detail, see How FollowingShieldBot Works on page 258. 

### **Your Turn – Verify Control Loop with Other Distances** 

To prove that the proportional control loop responds correctly to all six measured distances, fill in the table below.  The block diagrams have been solved for two of the six conditions, so you’ve only got four to try. 

![](images/sb-p256-2.png)

|**Condition**|**Measured**<br>**Distance**|**Set**<br>**Point**|**Error**<br>**(set point–**<br>**measured)**|**Output**<br>**(Kp × error)**|**Maneuver**<br>**Result**|
|---|---|---|---|---|---|
||0|2||||
|Too close|1|2|2 – 1 = 1|2 × –50 = -50|Slow reverse|
|Just right|2|2||||
||3|2||||
|Way too far|4|2|2 – 4 = -2|-2 × -50= -100|Fast forward|
||5|2||||

#### **Example Sketch: FollowingShieldBot** 

The FollowingShieldBot sketch repeats the proportional control loops just discussed at a rate of about 25 times per second.  So, all the proportional control calculations and servo speed updates happen 25 times each second.  The result is a BOE Shield-Bot that will follow your hand, a book, or another robot. 

- Create, save, and run the sketch FollowingShieldBot. 

- Point the BOE Shield-Bot at an 8 ½ x 11” sheet of paper held in front of it as though it’s a wall-obstacle.  The BOE Shield-Bot should maintain a fixed distance between itself and the sheet of paper.  (It will dance around a little because of the sensor noise mentioned earlier.) 

- Rotate the sheet of paper slightly; the BOE Shield-Bot should rotate with it. 

- Try using the sheet of paper to lead the BOE Shield-Bot around.  The BOE ShieldBot should follow it. 

- Move the sheet of paper too close to the BOE Shield-Bot, and it should back up, away from the paper. 

```cpp
/*
 * Robotics with the BOE Shield - FollowingShieldBot
 * Use proportional control to maintain a fixed distance between
 * BOE Shield-Bot and object in front of it.
 */ 

#include <Servo.h>                           // Include servo library
 
Servo servoLeft;                             // Declare left and right servos
Servo servoRight;

const int setpoint = 2;                      // Target distances
const int kpl = -50;                         // Proportional control constants 
const int kpr = -50;
 
void setup()                                 // Built-in initialization block
{ 
  pinMode(10, INPUT);  pinMode(9, OUTPUT);   // Left IR LED & Receiver
  pinMode(3, INPUT);  pinMode(2, OUTPUT);    // Right IR LED & Receiver

  tone(4, 3000, 1000);                       // Play tone for 1 second
  delay(1000);                               // Delay to finish tone

  servoLeft.attach(13);                      // Attach left signal to pin 13 
  servoRight.attach(12);                     // Attach right signal to pin 12
}  
 
void loop()                                  // Main loop auto-repeats
{
  int irLeft = irDistance(9, 10);            // Measure left distance
  int irRight = irDistance(2, 3);            // Measure right distance
  
  // Left and right proportional control calculations
  int driveLeft = (setpoint - irLeft) * kpl;     
  int driveRight = (setpoint - irRight) * kpr;
  
  maneuver(driveLeft, driveRight, 20);       // drive levels set speeds
} 

// IR distance measurement function

int irDistance(int irLedPin, int irReceivePin)
{  
  int distance = 0;
  for(long f = 38000; f <= 42000; f += 1000) {
    distance += irDetect(irLedPin, irReceivePin, f);
  }
  return distance;
}

// IR Detection function

int irDetect(int irLedPin, int irReceiverPin, long frequency)
{
  tone(irLedPin, frequency, 8);              // IRLED 38 kHz for at least 1 ms
  delay(1);                                  // Wait 1 ms
  int ir = digitalRead(irReceiverPin);       // IR receiver -> ir variable
  delay(1);                                  // Down time before recheck
  return ir;                                 // Return 1 no detect, 0 detect
}     

void maneuver(int speedLeft, int speedRight, int msTime)
{
  // speedLeft, speedRight ranges: Backward  Linear  Stop  Linear   Forward
  //                               -200      -100......0......100       200
  servoLeft.writeMicroseconds(1500 + speedLeft);   // Set Left servo speed
  servoRight.writeMicroseconds(1500 - speedRight); // Set right servo speed
  if(msTime==-1)                                   // if msTime = -1
  {                                  
    servoLeft.detach();                            // Stop servo signals
    servoRight.detach();   
  }
  delay(msTime);                                   // Delay for msTime
}
```

#### **How FollowingShieldBot Works** 

FollowingShieldBot declares three global constants: **`setpoint`** , **`kpl`** , and **`kpr`** .  Everywhere you see **`setpoint`** , it’s actually the number 2 (a constant).  Likewise, everywhere you see **`kpl`** , it’s actually the number -50.  Likewise with **`kpr`** . 

```cpp
const int setpoint = 2;  // Target distances
const int kpl = -50;     // Proportional control constants
const int kpr = -50;
```

The convenient thing about declaring constants for these values is that you can change them in one place, at the beginning of the sketch.  The changes you make at the beginning of the sketch will be reflected everywhere these constants are used.  For example, by changing the declaration for **`kpl`** from -50 to -45, every instance of **`kpl`** in the entire sketch changes from -50 to -45.  This is exceedingly useful for experimenting with and tuning the right and left proportional control loops. 

The first thing the **`loop`** function does is call the **`irDistance`** function for current distance measurements and copies the results to the **`irLeft`** and **`irRight`** variables. 

```cpp
void loop()                        // Main loop auto-repeats
{
  int irLeft = irDistance(9, 10);  // Measure left distance
  int irRight = irDistance(2, 3);  // Measure right distance
```

Remember the simple control loop calculation? 

_Output for maneuver   = (Distance set point – Measured distance) x Kp_ 

The next two lines of code perform those calculations for the right and left control loops, and store the output-for-maneuver results to variables named **`driveLeft`** and **`driveRight`** . 

```cpp
// Left and right proportional control calculations
int driveLeft = (setpoint - irLeft) * kpl;
int driveRight = (setpoint - irRight) * kpr;
```

Now, **`driveLeft`** and **`driveRight`** are ready to be passed to the **`maneuver`** function to set the servo speeds. 

```cpp
maneuver(driveLeft, driveRight, 20);  // Drive levels set speeds
}
```

Since each call to maneuver lasts for 20 ms, it delays the **`loop`** function from repeating for 20 ms.  The IR distance detection takes another 20 ms, so the **`loop`** repetition time is about 40 ms.  In terms of sampling rate, that translates to 25 samples per second. 

**Sampling Rate vs. Sample Interval:** The _sample interval_ is the time between one sample and the next.  The _sampling rate_ is the frequency at which the samples are taken.  If you know one term, <u>you can always figure out the other:  sampling rate = 1 ÷ sample interval.</u> 

### **Follow the Leader** 

Here's a leader BOE Shield-Bot followed by a shadow BOE Shield-Bot.  The lead robot is running a modified version of FastIrRoaming, with maneuver speeds reduced to +/- 40.  The shadow BOE Shield-Bot is running FollowingShieldBot.  One lead robot can string along a chain of 6 or 7 shadow robots.  Just add the paper panel to the rest of the shadow BOE Shield-Bots in the chain. 

![](images/sb-p260-1.png)

- If you are working on your own with one BOE Shield-Bot, you will be the leader! The leader-object can be a book, bottle or even just your hand. 

- If you are part of a class with two or more BOE Shield-Bots, mount a paper panel around the tail and both sides of a lead robot to make it more visible to the shadow robots, like in the picture. If you are making a chain of shadow robots, put a paper panel on each of them too. 

- Program the lead BOE Shield-Bot with SlowerIrRoamingForLeaderBot. 

- Program each shadow BOE Shield-Bot with FollowingShieldBot.  Each shadow robot’s IR LEDs should be pointing slightly to the left and right, and level with horizontal (not up or down). 

- Place a shadow BOE Shield-Bot behind the lead BOE Shield-Bot or other leaderobject.  The shadow BOE Shield-Bot should follow the leader at a fixed distance, so long as it is not distracted by another object such as a hand or a nearby wall. 

```cpp
/*
 * Robotics with the BOE Shield - SlowerIrRoamingForLeaderBot
 * Adaptation of RoamingWithWhiskers with IR object detection instead of
 * contact switches
 */

#include <Servo.h>                           // Include servo library

Servo servoLeft;                             // Declare left and right servos
Servo servoRight;

void setup()                                 // Built-in initialization block
{
  pinMode(10, INPUT);  
  pinMode(9, OUTPUT);   // Left IR LED & Receiver
  pinMode(3, INPUT);  
  pinMode(2, OUTPUT);    // Right IR LED & Receiver

  tone(4, 3000, 1000);                       // Play tone for 1 second
  delay(1000);                               // Delay to finish tone

  servoLeft.attach(13);                      // Attach left signal to pin 13
  servoRight.attach(12);                     // Attach right signal to pin 12
}  

void loop()                                  // Main loop auto-repeats
{

  int irLeft = irDetect(9, 10, 38000);       // Check for object on left
  int irRight = irDetect(2, 3, 38000);       // Check for object on right

  if((irLeft == 0) && (irRight == 0))        // If both sides detect
  {
    maneuver(-40, -40, 20);                // Backward 20 milliseconds
  }
  else if(irLeft == 0)                       // If only left side detects
  {
    maneuver(40, -40, 20);                 // Right for 20 ms
  }
  else if(irRight == 0)                      // If only right side detects
  {
    maneuver(-40, 40, 20);                 // Left for 20 ms
  }
  else                                       // Otherwise, no IR detects
  {
    maneuver(40, 40, 20);                  // Forward 20 ms
  }
}

int irDetect(int irLedPin, int irReceiverPin, long frequency)
{
  tone(irLedPin, frequency, 8);              // IRLED 38 kHz for at least 1 ms
  delay(1);                                  // Wait 1 ms
  int ir = digitalRead(irReceiverPin);       // IR receiver -> ir variable
  delay(1);                                  // Down time before recheck
  return ir;                                 // Return 1 no detect, 0 detect
}  

void maneuver(int speedLeft, int speedRight, int msTime)
{
  // speedLeft, speedRight ranges: Backward  Linear  Stop  Linear   Forward
  //                               -200      -100......0......100       200
  servoLeft.writeMicroseconds(1500 + speedLeft);   // Set Left servo speed
  servoRight.writeMicroseconds(1500 - speedRight); // Set right servo speed
  if(msTime==-1)                                   // if msTime = -1
  {                                  
    servoLeft.detach();                            // Stop servo signals
    servoRight.detach();   
  }
  delay(msTime);                                   // Delay for msTime
}
```

### **Your Turn – Experiment with the Constants** 

You can adjust the setpoint and proportionality constants to change the shadow BOE ShieldBot’s behavior.  Use your hand or a piece of paper to lead the shadow BOE Shield-Bot while doing these exercises: 

- Try running FollowingShieldBot using other values of **`kpr`** and **`kpl`** constants, ranging from 15 to 100.  Note the difference in how responsive the BOE ShieldBot is when following an object. 

- Try making adjustments to the value of the **`setpoint`** constant.  Try values from 0 to 4. 

You might notice some odd behaviors.  For example, if the setpoint is 0, it won’t back up. Want to figure out why? 

- Repeat the control loop exercises from Activity #1 with the setpoint at zero.  Can any measured distance cause it to back up with a set point of zero?
