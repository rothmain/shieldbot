## **Activity 1: Assembling the BOE Shield-Bot** 

This activity will guide you through assembling the BOE Shield-Bot, step by step.  In each step, you will gather a few of the parts, and then assemble them so that they match the pictures.  Each picture has instructions that go with it; make sure to follow them carefully. 

![](images/sb-p077-1.png)

#### **Tools** 

All of the tools needed are common and can be found in most households and school shops. 

They can also be purchased at local hardware stores. The Parallax screwdriver is included in 

![](images/sb-p077-2.png)

the Robotics Shield Kit, and the other two are optional but handy to have. 

- (1) screwdriver, Phillips #1 

- (1) 1/4″ combination wrench (recommended if you choose to use the Nylon-core lock nuts) 

- (1) needle-nose pliers (optional) 

   - Disconnect the programming cable and battery pack from your Arduino. 

   - Disconnect the servos from the BOE Shield. 

   - Set the BOE Shield’s 3-position power switch to position 0. 

### **Mount the Topside Hardware** 

#### **Parts List** 

- (1)  robot chassis 

- (2)  1″ standoffs (removed from BOE Shield) 

- (2)  pan-head screws, 1/4″ 4-40 (removed from BOE Shield) 

- (1)  rubber grommet, 13/32″ 

![](images/sb-p077-3.png)

#### **Instructions** 

- Remove the 1″ aluminum standoffs from the BOE Shield, and save the standoffs and screws. 

- Insert the 13/32″ rubber grommet into the hole in the center of the chassis. 

- Make sure the groove in the outer edge of the rubber grommet is seated on the metal edge of the hole. 

- Use two of the 1/4″ 4-40 screws to attach two of the standoffs to the top front of the chassis as shown. 

- Save the other two standoffs and screws for a later step. 

### **Remove the Servo Horns** 

![](images/sb-p078-1.png)

**Parts List** 

(2)  Parallax continuous rotation servos, previously centered 

#### **Instructions** 

- Use a Phillips screwdriver to remove the screws that hold the servo control horns on the output shafts. 

- Pull each horn upwards and off the servo output shaft. 

- **Save the screws; you will need them again soon!** 

![](images/sb-p079-1.png)

### **Mount the Servos on the Chassis** 

![](images/sb-p079-2.png)

#### **Parts List** 

(2)  BOE Shield-Bot Chassis, partially assembled. (2)  Parallax continuous rotation servos (8)  pan Head Screws, 3/8″ 4-40 

- (8)  steel nuts, your choice of regular 4-40 or lock nuts 

![](images/sb-p079-3.png)

- 1/4" combination wrench (optional, needed for lock nuts only) masking tape & pen 

#### **Instructions** 

**STOP!** Before taking the next step, you must have completed these Chapter 2 activities: Activity 4: Connect Servo Motors and Batteries on page 60, and Activity 5: Centering the Servos on 63. 

Decide how you want to mount your servos from the two options described and pictured below. Option 2 (right) is considered our standard small robot configuration, and our navigation code examples assume you have set up your robot this way. Code examples may need to be adjusted if you choose Option 1 (left). 

**Nuts Note:** You can choose to use either hex nuts or locknuts to mount your servos, both are provided. Locknuts provide a tighter connection, but if your robots need frequent repair or part replacements then hex nuts are the easiest to remove and reattach quickly. 

![](images/sb-p080-1.png)

**Outside-forward (left) —** the servos' mounting tabs seat outside the chassis, with their potentiometer access ports facing toward the front of the chassis. This allows easy access to adjust the potentiometers on an assembled robot, and also makes servo replacement quick. However, this gives the BOE Shield-Bot a longer, wider wheel base, so it will be a little less nimble on maneuvers and may need more pulses to make turns. 

**Inside-backward (right)** — the servos' mounting tabs seat inside the chassis, with their potentiometer access ports facing towards the battery pack.  This positions the axles close to the center of the BOE Shield-Bot, for maximum agility.  If you are diligent about centering your servos before building your BOE Shield-Bot, this causes no problems. 

- Attach the servos to the chassis using the Phillips screws and nuts. 

- Use pieces of masking tape to label the servos left (L) and right (R), as shown. 

### **Mount the Battery Pack** 

#### **Parts List** 

- (2)  Nylon flat-head slotted screws, 3/8″ 4-40 

- (2)  1" standoffs (removed from BOE Shield previously) 

- (1) 5-cell battery pack with 2.1 mm center-positive plug 

- _3/8” Nylon screws will go through outer holes and be secured to chassis with 1” standoffs._ 

![](images/sb-p081-1.png)

#### **Instructions** 

- Place the empty battery pack inside the chassis positioned as shown above. The easiest method is to insert one side, then press down on the other side until it is flush with the chassis. The fit may be snug, but it should snap into place using a small amount of force (below). 

![](images/sb-p081-2.png)

- Insert the two Nylon flat-head screws through the inside of the battery pack. Use the smaller set of holes that line up with the chassis mounting holes for the front standoffs. 

![](images/sb-p082-1.png)

- From the top of the chassis, thread a 1" standoff on each screw and tighten. 

- Pull the battery pack’s power cord and servo lines through the rubber grommet hole in the center of the chassis, as shown below. 

### **Mount the Wheels Parts List** 

- (1)  1/16″ cotter pin 

- (1)  tail wheel ball 

- (2)  O-ring tires 

![](images/sb-p082-2.png)

- (2)  plastic machined wheels 

- (2)  screws saved when removing the servo horns 

![](images/sb-p083-1.png)

#### **Instructions** 

The robot’s tail wheel is merely a plastic ball with a hole through the center.  A cotter pin holds it to the chassis and functions as an axle for the wheel. 

- Line up the hole in the tail wheel with the holes in the tail portion of the chassis. 

- Run the cotter pin through all three holes (chassis left, tail wheel, chassis right). 

- Bend the ends of the cotter pin apart so that it can’t slide back out of the hole. 

- Press each plastic wheel onto a servo output shaft, making sure the shaft lines up with, and sinks into, the wheel’s recess, then secure with the saved servo screws. 

- Set an O-ring tire on the outer edge of each wheel, in the channel between the teeth. 

![](images/sb-p083-2.png)

When you are done, your completed chassis will look like one of the pictures below.  The left shows the “outside-forward” servos, the right shows “inside-backward” servos. 

### **Attach the BOE Shield to the Chassis** 

#### **Parts List** 

- (4)  pan-head screws, 1/4″ 4-40 

- (1)  Board of Education Shield mounted to your Arduino module and secured with standoffs. 

#### **Instructions** 

- Set the BOE Shield on the four standoffs, lining them up with the four mounting holes on the outer corner of the board. 

- Make sure the white breadboard is closer to the drive wheels, not the tail wheel. 

- Attach the board to the standoffs with the pan-head screws. 

- Reconnect the servos to the servo headers. 

**Using Different Pins for the Servos:** The Arduino toggles Pin 13 briefly upon startup or reset. If this causes problems for a particular application, you can use Pins 11 and 12 instead of 12 and 13. Be sure to adjust your code accordingly. 

**ROBOTC:** If you are building the BOE Shield-Bot to use with ROBOTC instead, follow the 

directions here: http://learn.parallax.com/tutorials/setting-boe-shield-bot-servos-robotc 

![](images/sb-p084-1.png)

![](images/sb-p085-1.png)

![](images/sb-p085-2.png)

From the underside of the chassis, pull any excess servo and battery cable through the rubber grommet hole, and tuck the excess cable lengths between the servos and the chassis.
