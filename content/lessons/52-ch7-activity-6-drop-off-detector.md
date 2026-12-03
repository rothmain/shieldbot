## **Activity 6: Drop-off Detector** 

Up until now, your robot has mainly been programmed to take evasive maneuvers when an object is detected.  There are also applications where the BOE Shield-Bot must take evasive action when an object is not detected.  For example, if the BOE Shield-Bot is roaming on a table, its IR detectors might be looking down at the table surface.  The sketch should make it continue forward so long as both IR detectors can “see” the surface of the table. 

![](images/sb-p238-1.png)

- Disconnect power and programming cable. 

- Point your IR object detectors downward and outward as shown below. 

#### **Recommended Materials:** 

- (1) Roll of black vinyl electrical tape,  ¾″ (19 mm) wide, or black tempera paint and brush. (1) Sheet of white poster board,  22 x 28 in (56 x 71 cm). 

### **Simulating a Drop-Off with Poster Board** 

A sheet of white poster board with a border made of electrical tape or black tempera paint makes for a handy way to simulate the drop-off presented by a table edge, with much less risk to your BOE Shield-Bot. 

- Build a course like one shown below.  For electrical tape, make a small test patch on a piece of paper first to make sure the infrared detectors cannot see a reflection from it.  If it does not reflect infrared, use three strips edge to edge on the poster board with no paper visible between the strips. 

![](images/sb-p239-1.png)

22” (56 cm) 

- Run the sketch IrInterferenceSniffer to make sure that nearby fluorescent lighting will not interfere with your BOE Shield-Bot’s IR detectors. 

- Use TestBothIrAndIndicators to make sure that the BOE Shield-Bot detects the poster board but does not detect the electrical tape or paint. 

##### **If the BOE Shield-Bot still "sees" the electrical tape too clearly:** 

- Try adjusting the IR detectors and LEDs downward at shallower angles. 

- Try a different brand of vinyl electrical tape. 

- Try replacing the 2 kΩ resistors with 4.7 kΩ (yellow-violet-red) resistors to make the BOE Shield-Bot more nearsighted. 

- Adjust the **`tone`** command with different **`frequency`** arguments.  Here are some arguments that will make the BOE Shield-Bot more nearsighted: 39000, 40000, 41000. 

##### **If the Boe Shield-Bot seems nearsighted:** 

If you are using older IR LEDs, the BOE Shield-Bot might actually be having problems with being too nearsighted **.** Here are some remedies that will increase the BOE Shield-Bot’s sensitivity to objects and make it more far sighted: 

- Try replacing the 2 kΩ (red-black-red) resistors with 1 kΩ (red-black-brown) or even 470 Ω (yellow-violet-brown) resistors in series with the IR LEDs instead of 2 kΩ. 

- Try pointing the IR LEDs and detectors downward at a steeper angle so that the bot is looking at the surface right in front of it. 

##### **If you want to try a tabletop:** 

- Try an electrical tape or paint course first! 

- Remember to follow the same steps you followed before running the BOE ShieldBot in the electrical tape or paint delimited course! 

- Always be ready to pick your BOE Shield-Bot up from above as it approaches the edge of the table it’s navigating.  If the BOE Shield-Bot tries to drive off the edge, pick it up before it takes the plunge.  Otherwise, your Shield-Bot might become a Not-Bot! 

- Your BOE Shield-Bot may detect you if you are standing in its line of sight.  Its current sketch has no way to differentiate you from the table below it, so it might try to continue forward and off the edge of the table.  So, stay out of its detector’s line of sight as you spot. 

#### **Example Sketch: AvoidTableEdge** 

For the most part, programming your BOE Shield-Bot to navigate around a tabletop without going over the edge is a matter of adjusting the **`if...else if...else`** statements from FastIrRoaming.  First of all, instead of backing up, it will need to go forward 20 ms at a time when it sees objects with both detectors.  It will also need to turn toward objects instead of away from them, and it will need to turn for more than 20 ms when it sees the drop-off.  375 ms turns seem to work well, but it will be up to you to adjust that value for best performance. 

- Open FastIrNavigation and save it as AvoidTableEdge. 

- Modify the sketch so that it matches the Example Sketch.  Pay close attention to the conditions and **`maneuver`** calls in the **`loop`** function.  The condition that used to go forward for 20 ms now backs up for 250 ms.  Likewise, the condition that used to back up now goes forward for 20 ms.  Also, the condition that used to call for a 20 ms right turn now calls for a 375 ms left turn, and the condition that used to call for a 20 ms left turn now calls for a 375 ms right turn. 

- Test the sketch on your electrical tape or paint delimited course. 

- If you decide to try a tabletop, remember to follow the testing and spotting tips discussed earlier. 

```cpp
/*
 * Robotics with the BOE Shield - AvoidTableEdge
 * Adaptation of FastIrRoaming for table edge avoidance
 */

#include <Servo.h>                           // Include servo library
 
Servo servoLeft;                             // Declare left and right servos
Servo servoRight;
 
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
  
  int irLeft = irDetect(9, 10, 38000);       // Check for object on left
  int irRight = irDetect(2, 3, 38000);       // Check for object on right

  if((irLeft == 0) && (irRight == 0))        // Both sides see table surface
  {
    maneuver(200, 200, 20);                  // Forward 20 milliseconds
  }
  else if(irLeft == 0)                       // Left OK, drop-off on right
  {
    maneuver(-200, 200, 375);                // Left for 375 ms
  }
  else if(irRight == 0)                      // Right OK, drop-off on left
  {
    maneuver(200, -200, 375);                // Right for 375 ms
  }
  else                                       // Drop-off straight ahead
  {
    maneuver(-200, -200, 250);               // Backward 250 ms before retry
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

#### **How AvoidTableEdge Works** 

Since AvoidTableEdge is just FastIrRoaming with a modified **`if…else if…else`** statement in its **`loop`** function, let’s look at the two statements side by side. 

```cpp
// From FastIrRoaming  //From AvoidTableEdge
if((irLeft == 0) && (irRight == 0))
{  if((irLeft == 0) && (irRight == 0))
  {
    maneuver(-200, -200, 20);
  }  maneuver(200, 200, 20);
}
else if(irLeft == 0)
else if(irLeft == 0)
{  {
    maneuver(200, -200, 20);
  }  maneuver(-200, 200, 375);
}
else if(irRight == 0)  else if(irRight == 0)
{  {
    maneuver(-200, 200, 20);
  }  maneuver(200, -200, 375);
}
else
else
{  {
    maneuver(200, 200, 20);
  }  maneuver(-200, -200, 250);
}
}
```

In response to **`if((irLeft == 0) && (irRight == 0))`** , FastIrRoaming backs up with **`maneuver(-200, -200, 20)`** because both IR detectors see an obstacle.  In contrast, AvoidTableEdge goes forward with **`maneuver(200, 200, 20)`** because both IR detectors see the table, which means it’s safe to move forward for another 20 ms. 

In response to else **`if(irLeft == 0)`** , FastIrRoaming turns right for 20 ms, taking a step toward avoiding an obstacle on the left with **`maneuver(200, -200,  20)`** .  AvoidTableEdge instead turns away from a drop-off that must be on its right.  That’s because the first **`if`** statement where both IR detectors could see the table was not true.  If it was, the **`if…else if…else`** statement would not have made it to this **`else if`** condition.  It means 

the left IR detector does see the table, but the right one does not.  So the code makes the robot turn left for 0.375 seconds with **`maneuver(-200, 200, 375)`** .  This should make it avoid a drop-off that must have been detected on the right. 

In response to **`else if (irRight == 0)`** , FastIrRoaming turns left for 20 ms, taking an incremental step toward avoiding an obstacle on the right.  At this point in the **`if…else if…else`** statement, we know that the right IR detector does see an object, but the left one does not.  Again, that’s because, it would have handled the condition where both IR detectors see the table with the first if statement.  So, the left IR detector does not see the object and turns right for 0.375 seconds with **`maneuver(200, -200, 375)`** . 

#### **Your Turn** 

The 375 ms turns to avoid the table edge can be adjusted for different applications.  For example, if the BOE Shield-Bot is supposed to hug the edge of the table, smaller turns might be useful.  In a contest where the BOE Shield-Bot is supposed to push objects out of an area, a larger turn (but not too large) would be better so that it zigzags back and forth across the table. 

You can modify the code to make shallower turns by using a smaller **`msTime`** parameter value in the **`maneuver`** function calls.  For example, if you change the 375 in **`maneuver(-200, 200, 375)`** to 300, it will make shallower left turns.  If you change it to 450, it will make sharper left turns. 

- Modify AvoidTableEdge so that it closely follows the edge of the simulated dropoff course. Adjust the **`msTime`** parameter values in calls to **`maneuver`** to make the BOE Shield-Bot execute smaller turns when it sees the drop-off.  How small can you make the turn before it tries to fall off? 

- Experiment with pivoting away from the table edge to make the BOE Shield-Bot roam inside the perimeter instead of following the edge.
