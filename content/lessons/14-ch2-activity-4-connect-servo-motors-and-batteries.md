## **Activity 4: Connect Servo Motors and Batteries** 

From the robot navigation standpoint, continuous rotation servos offer a great combination of simplicity, usefulness and low price.  The Parallax continuous rotation servos are the 

![](images/sb-p060-4.png)

![](images/sb-p060-5.png)

In this activity, you will connect your servos to the Board of Education Shield’s servo ports, which will connect them to supply voltage, ground, and a signal pin.  You will also connect a battery supply to your Arduino because, under certain conditions, servos can end up demanding more current than a USB supply is designed to deliver. 

**Servo Control Horn, 4-point Star vs. Round** 

It doesn’t make a difference.  So long as it is labeled “continuous rotation” it’s the servo for your BOE Shield-Bot.  You’ll remove the control horn and replace it with a wheel. 

**Standard Servos vs. Continuous Rotation Servos** 

Standard servos are designed to receive electronic signals that tell them what position to hold. These servos control the positions of radio controlled airplane flaps, boat rudders, and car steering.  Continuous rotation servos receive the same electronic signals, but instead turn at certain speeds and directions. Continuous rotation servos are handy for controlling wheels and <u>pulleys.</u> 

### **Connect the Servos to the BOE Shield** 

![](images/sb-p061-1.png)

Leave the LED circuits from the last activity on your board. They will be used later to monitor the signals the Arduino sends to the servos to control their motion. 

**Parts List** 

(2) Parallax continuous rotation servos 

(1) BOE Shield with built and tested LED indicator circuits from the previous activity 

#### **Instructions** 

- Set your Shield’s power switch to position-0. 

 Disconnect all sources of power from the Arduino **<u>including the USB cable</u>** <u>.</u> Between the servo headers on the BOE Shield is a jumper that connects the servo power supply to either Vin or 5V.  To move it, pull it upwards and off the pair of pins it covers, then push it onto the pair of pins you want it to rest on.  The BOE Shield-Bot’s battery pack will supply 7.5 V.  Since the servos are rated for 4–6 V, we want to make sure the jumper is set to 5V.  Also, a steady 5 V voltage supply will support a consistent servo speed, and more accurate navigation, than voltage that varies as batteries discharge. 

![](images/sb-p061-2.png)

- Make sure your BOE Shield’s power jumper is set to 5V; if not, set it now. 

###### _This  jumper is set to 5 V._ 

_DO NOT set the jumper to Vin!_ 

The picture below shows the schematic of the circuit you create by plugging the servos into ports 13 and 12 on the BOE Shield. Pay careful attention to wire color as you plug in the cables: the black wire should be at the bottom, and the white one should be at the top. 

- Connect your servos to your BOE Shield as shown in the diagram below. The left servo connects to port 13 and the right servo connects to port 12. 

![](images/sb-p062-1.png)

- Make sure that you follow the cable colors shown in the figure, with the black wire closer to the breadboard and the white wire closer to the board’s edge. 

![](images/sb-p062-2.png)

![](images/sb-p062-3.png)

### **Connect the Battery Pack to the BOE Shield** 

To properly power the servos, you’ll need to switch to an external battery pack now.  When servos make sudden direction changes or push against resistance to rotation, they can draw more current than a USB port is designed to supply.  Also, it would be no fun for the BOE Shield-Bot to be tethered to the computer forever!  So, from here on out we’ll be using an external battery pack with five 1.5 V AA batteries.  This will supply your system with 7.5 V and plenty of current for the voltage regulators and servos. From here forward, remember two things: 

1. **ALWAYS unplug the battery pack** when you are done experimenting for a while.  Even when the power switch on your BOE Shield is off (position-0), the Arduino module will still draw power from the batteries. 

2. **Unplug the programming cable too** , whenever you unplug the battery pack. That way, you won’t accidentally try to run the servos off of USB power. 

###### **CAUTION: AC powered DC supplies are not recommended for the BOE Shield-Bot.** 

Some DC supplies provide much higher voltage than their rating.  The BOE Shield-bot is designed for use with a 7.2–7.5 V battery supply.  It will work with higher supply voltages at low loads, but the servo loads can heat up the regulator until it shuts off to protect itself. 

#### **Parts List** 

(5) 1.5 volt AA batteries 

- (1) 5-cell battery pack 

![](images/sb-p063-1.png)

#### **Load the Batteries** 

- Load the batteries into the battery pack. 

- Plug the battery pack into the Arduino’s power jack. When you are done, it should resemble the picture below.
